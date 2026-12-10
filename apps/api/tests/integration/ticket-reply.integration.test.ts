// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';

// Custom Modules
import { accountWithRole, setupAdminAccount, signedInCustomer } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { addMember, createOrganization } from './support/organizations';
import { listStoredKeys, readStoredObject } from './support/storage';
import { createTicket, readTicket } from './support/tickets';
import Asset from 'src/database/asset.entity';

/** An ID nothing has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

/** One file to attach to a reply. */
interface Attachment {
    /** What the file holds. */
    content: Buffer;
    /** The type the sender claims, which the API must not trust. */
    contentType: string;
    /** The name the sender gives it. */
    filename: string;
}

/** A PNG as far as the API can tell: its signature bytes, then filler. */
const png: Attachment = {
    content: Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 7)]),
    contentType: 'image/png',
    filename: 'screenshot.png'
};

/** A PDF, sent with a claimed type that is wrong on purpose. */
const pdf: Attachment = {
    content: Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n'),
    contentType: 'application/octet-stream',
    filename: 'invoice.pdf'
};

/** A DOCX as far as the API can tell: a ZIP signature whose file list names the Word parts. */
const docx: Attachment = {
    content: Buffer.concat([
        Buffer.from([0x50, 0x4b, 0x03, 0x04]),
        Buffer.from('[Content_Types].xml word/document.xml'),
        Buffer.alloc(32, 1)
    ]),
    contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    filename: 'letter.docx'
};

/** A program, which no ticket accepts. */
const program: Attachment = {
    content: Buffer.concat([Buffer.from('MZ'), Buffer.alloc(64, 0)]),
    contentType: 'application/x-msdownload',
    filename: 'setup.exe'
};

/** The newest message of `ticket`. */
function lastMessage(ticket: {
    messageList: { attachmentList: { contentType: string; id: string }[]; body: string }[];
}) {
    return ticket.messageList[ticket.messageList.length - 1];
}

describe('replying to a ticket and its attachments', () => {
    let harness: IntegrationApp;

    beforeAll(async () => {
        harness = await createIntegrationApp();
    });

    /** Every test starts on a new install, so none depends on what another did. */
    beforeEach(async () => {
        await harness.reset();
    });

    afterAll(async () => {
        await harness.close();
    });

    /** The install: an admin and an agent, the organization Acme with its admin and two members, and the
     * organization Rival with its own admin. */
    async function scene() {
        const { account: adminAccount, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const agent = await accountWithRole(harness, admin, 'agent@example.com', AccountRole.PlatformAgent);
        const owner = await signedInCustomer(harness, 'owner@example.com');
        const acme = await createOrganization(owner.client, 'Acme');
        const member = await signedInCustomer(harness, 'member@example.com');
        const other = await signedInCustomer(harness, 'other@example.com');
        const rival = await signedInCustomer(harness, 'rival@example.com');

        await createOrganization(rival.client, 'Rival');
        await addMember(harness, member.account.id, acme, AccountRole.OrganizationMember);
        await addMember(harness, other.account.id, acme, AccountRole.OrganizationMember);

        return { acme, admin, adminAccount, agent, member, other, owner, rival };
    }

    /** Replies to the ticket as `client`, with the text `body`, the form fields `extra` and `files`. */
    function reply(
        client: Client,
        ticketID: string,
        body: string,
        files: Attachment[] = [],
        extra: Record<string, string> = {}
    ) {
        return client.submit(`/ticket/message/${ticketID}`, { body, ...extra }, 'files', files);
    }

    /** The assets table, to read the storage key the API keeps out of its responses. */
    function assets(): Repository<Asset> {
        return harness.app.get<Repository<Asset>>(getRepositoryToken(Asset));
    }

    it('I11. reopens a finished or waiting ticket on a customer reply, and leaves it alone for staff', async () => {
        const { acme, admin, member, other, owner } = await scene();
        const ticketID = await createTicket(member.client, { organizationID: acme });

        const first = await reply(member.client, ticketID, 'Still broken');

        expect(first.status).toBe(201);
        expect(first.body.data.status).toBe(TicketStatus.Open);
        expect(lastMessage(first.body.data)).toMatchObject({
            attachmentList: [],
            author: { id: member.account.id },
            body: 'Still broken',
            isInternal: false
        });
        expect(
            first.body.data.eventList.filter(
                ({ type }: { type: TicketEventType }) => type === TicketEventType.StatusChanged
            )
        ).toEqual([]);

        for (const status of [TicketStatus.Pending, TicketStatus.Resolved, TicketStatus.Closed]) {
            await admin.patch(`/ticket/${ticketID}`, { status });

            const replied = await reply(member.client, ticketID, `Back from ${status}`);

            expect(replied.status).toBe(201);
            expect(replied.body.data.status).toBe(TicketStatus.Open);
        }

        const events = (await readTicket(admin, ticketID)).eventList.filter(
            ({ type }: { type: TicketEventType }) => type === TicketEventType.StatusChanged
        );

        expect(events.filter(({ toValue }: { toValue: string }) => toValue === TicketStatus.Open)).toHaveLength(3);

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Resolved });

        const staff = await reply(admin, ticketID, 'We fixed it');

        expect(staff.status).toBe(201);
        expect(staff.body.data.status).toBe(TicketStatus.Resolved);
        expect((await reply(owner.client, ticketID, 'Me too')).body.data.status).toBe(TicketStatus.Open);

        const refused = await reply(other.client, ticketID, 'Not mine');

        expect(refused.status).toBe(404);
        expect(refused.body.message).toBe('Ticket not found.');
        expect((await reply(member.client, unknownID, 'Nothing')).status).toBe(404);
        expect((await reply(member.client, ticketID, '')).status).toBe(400);
        expect((await member.client.post(`/ticket/message/${ticketID}`, {})).status).toBe(400);
    });

    it('I11. clears a retired department and a lost assignee when a customer reply reopens a closed ticket', async () => {
        const { acme, admin, agent, member } = await scene();
        const department = (await admin.post('/department', { code: 'support', name: 'Support' })).body.data.id;

        await admin.post(`/department/member/${department}`, { accountID: agent.account.id });

        const ticketID = await createTicket(admin, {
            assignedAccountID: agent.account.id,
            departmentID: department,
            organizationID: acme,
            requesterID: member.account.id
        });

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Closed });
        await admin.patch(`/department/${department}`, { isActive: false });

        const replied = await reply(member.client, ticketID, 'It came back');

        expect(replied.body.data).toMatchObject({
            assignedAccount: null,
            assignedDepartment: null,
            status: TicketStatus.Open
        });
    });

    it('I11. keeps internal notes to staff, and refuses every reply on a locked ticket', async () => {
        const { acme, admin, agent, member, owner } = await scene();
        const ticketID = await createTicket(member.client, { organizationID: acme });
        const forbidden = await reply(member.client, ticketID, 'Secret', [], { isInternal: 'true' });

        expect(forbidden.status).toBe(403);
        expect(forbidden.body.message).toBe('Only staff can add internal notes.');
        expect((await reply(owner.client, ticketID, 'Secret', [], { isInternal: 'true' })).status).toBe(403);
        expect((await reply(member.client, ticketID, 'Odd', [], { isInternal: 'maybe' })).status).toBe(400);

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Resolved });

        const note = await reply(agent.client, ticketID, 'Check the logs', [], { isInternal: 'true' });

        expect(note.status).toBe(201);
        expect(lastMessage(note.body.data)).toMatchObject({ body: 'Check the logs', isInternal: true });
        expect(note.body.data.status).toBe(TicketStatus.Resolved);
        expect(
            (await readTicket(member.client, ticketID)).messageList.map(({ body }: { body: string }) => body)
        ).toEqual(['Something is wrong.']);

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Locked });

        const messageCount = (await readTicket(admin, ticketID)).messageList.length;
        const customerRefused = await reply(member.client, ticketID, 'Hello?');
        const staffRefused = await reply(admin, ticketID, 'Hello?');
        const noteRefused = await reply(admin, ticketID, 'Hello?', [], { isInternal: 'true' });

        expect(customerRefused.status).toBe(409);
        expect(customerRefused.body.message).toBe('This ticket is locked. Please open a new ticket.');
        expect(staffRefused.status).toBe(409);
        expect(staffRefused.body.message).toBe(
            'This ticket is locked. Set it back to closed before replying, then lock it again.'
        );
        expect(noteRefused.status).toBe(409);

        const locked = await readTicket(admin, ticketID);

        expect(locked.messageList).toHaveLength(messageCount);
        expect(locked.status).toBe(TicketStatus.Locked);

        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Closed });

        const afterwards = await reply(admin, ticketID, 'Closing note');

        expect(afterwards.status).toBe(201);
        expect(afterwards.body.data.status).toBe(TicketStatus.Closed);
    });

    it('I12. stores each attachment by what it really is, and keeps its storage key out of the response', async () => {
        const { acme, member } = await scene();
        const ticketID = await createTicket(member.client, { organizationID: acme });
        const replied = await reply(member.client, ticketID, 'See attached', [png, pdf, docx]);

        expect(replied.status).toBe(201);

        const attachments = lastMessage(replied.body.data).attachmentList as {
            contentType: string;
            fileName: string;
            id: string;
            size: number;
        }[];

        expect(attachments.map(({ fileName }) => fileName).sort()).toEqual([
            'invoice.pdf',
            'letter.docx',
            'screenshot.png'
        ]);
        expect(attachments.every((attachment) => !('storageKey' in attachment))).toBe(true);

        for (const [file, contentType] of [
            [png, 'image/png'],
            [pdf, 'application/pdf'],
            [docx, docx.contentType]
        ] as [Attachment, string][]) {
            const shown = attachments.find(({ fileName }) => fileName === file.filename);
            const stored = await assets().findOneByOrFail({ id: shown.id });

            expect(shown).toMatchObject({ contentType, size: file.content.length });
            expect(stored).toMatchObject({ contentType, fileName: file.filename, size: file.content.length });
            expect(await readStoredObject(stored.storageKey)).toEqual(file.content);
        }

        const json = { content: Buffer.from('{"a":1}'), contentType: 'text/plain', filename: 'data.json' };
        const text = { content: Buffer.from('plain words'), contentType: 'application/json', filename: 'note.txt' };
        const more = await reply(member.client, ticketID, 'Text files', [json, text]);

        expect(
            lastMessage(more.body.data)
                .attachmentList.map(({ contentType }: { contentType: string }) => contentType)
                .sort()
        ).toEqual(['application/json', 'text/plain']);

        const created = await member.client.submit(
            '/ticket',
            { body: 'Opening with a file', organizationID: acme, subject: 'With file' },
            'files',
            [pdf]
        );

        expect(created.status).toBe(201);
        expect(created.body.data.messageList[0].attachmentList).toHaveLength(1);
        expect(created.body.data.messageList[0].attachmentList[0]).toMatchObject({ fileName: 'invoice.pdf' });
    });

    it('I12. accepts five files and refuses six, a file over 5 MB, and a type that is not allowed', async () => {
        const { acme, member } = await scene();
        const ticketID = await createTicket(member.client, { organizationID: acme });
        const five = Array.from({ length: 5 }, (_, index) => ({ ...png, filename: `shot-${index}.png` }));

        expect((await reply(member.client, ticketID, 'Five', five)).status).toBe(201);

        const keysBefore = await listStoredKeys();
        const assetsBefore = await assets().count();
        const messagesBefore = (await readTicket(member.client, ticketID)).messageList.length;
        const tooMany = await reply(member.client, ticketID, 'Six', [...five, png]);
        const tooBig = await reply(member.client, ticketID, 'Huge', [
            { content: Buffer.alloc(5 * 1024 * 1024 + 1, 'a'), contentType: 'text/plain', filename: 'big.txt' }
        ]);
        const notAllowed = await reply(member.client, ticketID, 'Program', [program]);
        const mixed = await reply(member.client, ticketID, 'One good, one bad', [png, program]);
        const empty = await reply(member.client, ticketID, 'Nothing inside', [
            { content: Buffer.alloc(0), contentType: 'text/plain', filename: 'empty.txt' }
        ]);

        expect(tooMany.status).toBe(400);
        expect(tooBig.status).toBe(413);
        expect(notAllowed.status).toBe(415);
        expect(notAllowed.body.message).toBe('That type of file is not allowed here.');
        expect(mixed.status).toBe(415);
        expect(empty.status).toBeGreaterThanOrEqual(400);
        expect(await listStoredKeys()).toEqual(keysBefore);
        expect(await assets().count()).toBe(assetsBefore);
        expect((await readTicket(member.client, ticketID)).messageList).toHaveLength(messagesBefore);
    });

    it('I13. sends a signed link to the file for whoever may see the ticket, and 404 to everyone else', async () => {
        const { acme, admin, agent, member, other, owner, rival } = await scene();
        const ticketID = await createTicket(member.client, { organizationID: acme });
        const visible = lastMessage((await reply(member.client, ticketID, 'Public', [pdf])).body.data)
            .attachmentList[0];
        const noteReply = await reply(admin, ticketID, 'Internal', [png], { isInternal: 'true' });
        const hidden = lastMessage(noteReply.body.data).attachmentList[0];

        const link = await member.client.get(`/asset/${visible.id}`);

        expect(link.status).toBe(302);
        expect(link.headers['cache-control']).toBe('private, no-store');
        expect(link.headers.location.startsWith(process.env.STORAGE_ENDPOINT)).toBe(true);

        const download = await fetch(link.headers.location);

        expect(download.status).toBe(200);
        expect(Buffer.from(await download.arrayBuffer())).toEqual(pdf.content);
        expect(download.headers.get('content-disposition')).toContain('invoice.pdf');

        for (const client of [owner.client, agent.client, admin]) {
            expect((await client.get(`/asset/${visible.id}`)).status).toBe(302);
        }

        for (const client of [other.client, rival.client]) {
            const refused = await client.get(`/asset/${visible.id}`);

            expect(refused.status).toBe(404);
            expect(refused.body.message).toBe('File not found.');
        }

        for (const client of [agent.client, admin]) {
            expect((await client.get(`/asset/${hidden.id}`)).status).toBe(302);
        }

        for (const client of [member.client, owner.client]) {
            expect((await client.get(`/asset/${hidden.id}`)).status).toBe(404);
        }

        const missing = await member.client.get(`/asset/${unknownID}`);

        expect(missing.status).toBe(404);
        expect(missing.body.message).toBe('File not found.');
        expect((await member.client.get('/asset/not-an-id')).status).toBe(400);
        expect([401, 403]).toContain((await harness.client().get(`/asset/${visible.id}`)).status);
    });
});
