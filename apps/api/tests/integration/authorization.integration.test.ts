// NPM Modules
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import sharp from 'sharp';
import request, { Response } from 'supertest';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import { accountWithRole, giveRole, setupAdminAccount, signedInCustomer } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { addMember, createOrganization, invite } from './support/organizations';
import { createReply } from './support/replies';
import { backdateStatus, createTicket, readTicket } from './support/tickets';
import TicketService from 'src/ticket/ticket.service';

/** An ID nothing has. */
const unknownID = '00000000-0000-4000-8000-000000000000';

/** Every route that answers without a session. A new route belongs here only if anyone on the internet may call it. */
const publicRouteList = [
    'GET /account/setup-admin',
    'POST /account/login',
    'POST /account/password-forgot',
    'PATCH /account/password-reset',
    'POST /account/register',
    'POST /account/setup-admin',
    'POST /invitation/decline',
    'POST /invitation/preview',
    'POST /mfa/resend',
    'POST /mfa/verify',
    'POST /verification/email/confirm',
    'POST /verification/email/resend'
];

/** How a client calls a route of each method the API has. */
const senders: Record<string, (client: Client, path: string) => Promise<Response>> = {
    delete: (client, path) => client.delete(path),
    get: (client, path) => client.get(path),
    patch: (client, path) => client.patch(path, {}),
    post: (client, path) => client.post(path, {})
};

/** A request that has to be refused: what it is, how to send it, and the status it has to get. */
type Attempt = [string, () => Promise<Response>, number];

/** Sends every attempt in turn and checks each got its status, naming the ones that didn't. */
async function expectRefused(attemptList: Attempt[]): Promise<void> {
    const answered: string[] = [];

    for (const [name, send] of attemptList) {
        answered.push(`${name}: ${(await send()).status}`);
    }

    expect(answered).toEqual(attemptList.map(([name, , status]) => `${name}: ${status}`));
}

describe('authorization across organizations', () => {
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

    /** Every route the running API has, as `METHOD /path`, with `{parameter}` where it takes one. */
    function routeList(): string[] {
        const { paths } = SwaggerModule.createDocument(harness.app, new DocumentBuilder().build());

        return Object.entries(paths).flatMap(([path, operations]) =>
            Object.keys(operations).map((method) => `${method.toUpperCase()} ${path}`)
        );
    }

    /** The organization Acme, with its admin, a member who has a ticket with an attachment, a logo and a pending
     * invitation, and the organization Rival with its own admin. */
    async function scene() {
        const { account: adminAccount, client: admin } = await setupAdminAccount(harness, 'root@example.com');
        const agent = await accountWithRole(harness, admin, 'agent@example.com', AccountRole.PlatformAgent);
        const owner = await signedInCustomer(harness, 'owner@example.com');
        const acme = await createOrganization(owner.client, 'Acme');
        const member = await signedInCustomer(harness, 'member@example.com');
        const rival = await signedInCustomer(harness, 'rival@example.com');
        const rivalOrganization = await createOrganization(rival.client, 'Rival');

        await addMember(harness, member.account.id, acme, AccountRole.OrganizationMember);

        const picture = await sharp({ create: { background: '#c0392b', channels: 3, height: 10, width: 10 } })
            .png()
            .toBuffer();
        const logo = await owner.client.upload(`/organization/${acme}/logo`, 'file', picture, {
            contentType: 'image/png',
            filename: 'logo.png'
        });
        const ticketID = await createTicket(member.client, { organizationID: acme, subject: 'Payroll is wrong' });
        const replied = await member.client.submit(`/ticket/message/${ticketID}`, { body: 'Attached.' }, 'files', [
            { content: Buffer.from('%PDF-1.4\n%%EOF\n'), contentType: 'application/pdf', filename: 'payslip.pdf' }
        ]);
        const invitation = await invite(
            harness,
            owner.client,
            `/invitation/organization/${acme}`,
            'friend@example.com',
            AccountRole.OrganizationMember
        );

        return {
            acme,
            admin,
            adminAccount,
            agent,
            attachmentID: String(replied.body.data.messageList.at(-1).attachmentList[0].id),
            invitationID: invitation.id,
            logoID: String((await owner.client.get(`/organization/${acme}`)).body.data.logo.id),
            logoStatus: logo.status,
            member,
            owner,
            picture,
            rival,
            rivalOrganization,
            ticketID
        };
    }

    it('K1. answers 401 on every route that is not public, with no session or a made-up one', async () => {
        const routes = routeList();
        const protectedRouteList = routes.filter((route) => !publicRouteList.includes(route));
        const anonymous = harness.client();

        expect(routes).toEqual(expect.arrayContaining(publicRouteList));
        expect(protectedRouteList.length).toBeGreaterThan(50);

        await expectRefused(
            protectedRouteList.map((route): Attempt => {
                const [method, path] = route.split(' ');

                return [route, () => senders[method.toLowerCase()](anonymous, path.replace(/{\w+}/g, unknownID)), 401];
            })
        );

        const forged = await request(harness.app.getHttpServer())
            .get('/ticket')
            .set('Cookie', `${process.env.COOKIE_NAME}=not-a-session`);

        expect(forged.status).toBe(401);
    });

    it('K2. refuses another organization’s admin everything of this one, and changes nothing', async () => {
        const { acme, attachmentID, invitationID, logoID, logoStatus, member, owner, picture, rival, ...rest } =
            await scene();
        const { rivalOrganization, ticketID } = rest;
        const { client } = rival;
        const organization = `/organization/${acme}`;
        const memberID = member.account.id;
        const before = await readTicket(owner.client, ticketID);

        expect(logoStatus).toBe(201);

        await expectRefused([
            ['read the organization', () => client.get(organization), 403],
            ['rename it', () => client.patch(organization, { name: 'Taken' }), 403],
            ['deactivate it', () => client.delete(organization), 403],
            ['list its members', () => client.get(`${organization}/member`), 403],
            [
                'promote its member',
                () => client.patch(`${organization}/member/${memberID}`, { role: AccountRole.OrganizationAdmin }),
                403
            ],
            ['remove its member', () => client.delete(`${organization}/member/${memberID}`), 403],
            [
                'replace its logo',
                () =>
                    client.upload(`${organization}/logo`, 'file', picture, {
                        contentType: 'image/png',
                        filename: 'logo.png'
                    }),
                403
            ],
            ['list its invitations', () => client.get(`/invitation/organization/${acme}`), 403],
            [
                'invite into it',
                () =>
                    client.post(`/invitation/organization/${acme}`, {
                        invitedEmail: 'intruder@example.com',
                        role: AccountRole.OrganizationAdmin
                    }),
                403
            ],
            ['revoke its invitation', () => client.post(`/invitation/${invitationID}/revoke`), 403],
            ['accept its invitation', () => client.post(`/invitation/${invitationID}/accept`), 403],
            ['decline its invitation', () => client.post(`/invitation/${invitationID}/decline`), 403],
            [
                'promote its member through your own organization',
                () =>
                    client.patch(`/organization/${rivalOrganization}/member/${memberID}`, {
                        role: AccountRole.OrganizationAdmin
                    }),
                404
            ],
            [
                'remove its member through your own organization',
                () => client.delete(`/organization/${rivalOrganization}/member/${memberID}`),
                404
            ],
            ['read its ticket', () => client.get(`/ticket/${ticketID}`), 404],
            ['change its ticket', () => client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Closed }), 404],
            ['reply to its ticket', () => client.submit(`/ticket/message/${ticketID}`, { body: 'Hi' }, 'files'), 404],
            [
                'open a ticket in it',
                () => client.post('/ticket', { body: 'Hi', organizationID: acme, subject: 'Hi' }),
                404
            ],
            ['download its attachment', () => client.get(`/asset/${attachmentID}`), 404],
            ['download its logo', () => client.get(`/asset/${logoID}`), 404]
        ]);

        const after = await owner.client.get(organization);

        expect(after.body.data).toMatchObject({ isActive: true, logo: { id: logoID }, name: 'Acme' });
        expect((await owner.client.get(`${organization}/member`)).body.data).toHaveLength(2);
        expect((await owner.client.get(`/invitation/organization/${acme}`)).body.data).toHaveLength(1);
        expect(await readTicket(owner.client, ticketID)).toEqual(before);
    });

    it('K3. ends a removed member’s access at once, in the same session, and leaves their other organizations', async () => {
        const { acme, admin, attachmentID, logoID, member, owner, rivalOrganization, ticketID } = await scene();
        const { client } = member;

        await addMember(harness, member.account.id, rivalOrganization, AccountRole.OrganizationMember);

        const elsewhere = await createTicket(client, { organizationID: rivalOrganization, subject: 'Elsewhere' });

        for (const path of [`/organization/${acme}`, `/ticket/${ticketID}`]) {
            expect((await client.get(path)).status).toBe(200);
        }

        expect((await owner.client.delete(`/organization/${acme}/member/${member.account.id}`)).status).toBe(200);

        await expectRefused([
            ['read the organization', () => client.get(`/organization/${acme}`), 403],
            ['read their old ticket', () => client.get(`/ticket/${ticketID}`), 404],
            ['change it', () => client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Closed }), 404],
            ['reply to it', () => client.submit(`/ticket/message/${ticketID}`, { body: 'Hi' }, 'files'), 404],
            ['open a ticket', () => client.post('/ticket', { body: 'Hi', organizationID: acme, subject: 'Hi' }), 404],
            ['download their attachment', () => client.get(`/asset/${attachmentID}`), 404],
            ['download the logo', () => client.get(`/asset/${logoID}`), 404]
        ]);

        const list = (await client.get('/ticket')).body.data;

        expect(list.data.map(({ id }: { id: string }) => id)).toEqual([elsewhere]);
        expect(list.total).toBe(1);
        expect((await client.get('/organization')).body.data.map(({ id }: { id: string }) => id)).toEqual([
            rivalOrganization
        ]);
        expect((await readTicket(admin, ticketID)).requester.id).toBe(member.account.id);

        expect((await admin.delete(`/organization/${rivalOrganization}/member/${member.account.id}`)).status).toBe(200);
        expect((await client.get('/ticket')).status).toBe(403);
        expect((await client.get(`/ticket/${elsewhere}`)).status).toBe(403);
    });

    it('K4. takes a demoted admin’s management away at once, in the same session', async () => {
        const { acme, admin, attachmentID, member, owner, ticketID } = await scene();

        expect(
            (
                await admin.patch(`/organization/${acme}/member/${member.account.id}`, {
                    role: AccountRole.OrganizationAdmin
                })
            ).status
        ).toBe(200);
        expect(
            (
                await member.client.patch(`/organization/${acme}/member/${owner.account.id}`, {
                    role: AccountRole.OrganizationMember
                })
            ).status
        ).toBe(200);

        await expectRefused([
            ['list members', () => owner.client.get(`/organization/${acme}/member`), 403],
            ['list invitations', () => owner.client.get(`/invitation/organization/${acme}`), 403],
            ['rename the organization', () => owner.client.patch(`/organization/${acme}`, { name: 'Back' }), 403],
            ['read a member’s ticket', () => owner.client.get(`/ticket/${ticketID}`), 404],
            ['download its attachment', () => owner.client.get(`/asset/${attachmentID}`), 404]
        ]);

        expect((await owner.client.get('/ticket')).body.data).toMatchObject({ data: [], total: 0 });
    });

    it('K5. never widens a customer’s ticket list, whatever the filters name', async () => {
        const { acme, admin, agent, member, owner, rival, rivalOrganization, ticketID } = await scene();
        const team = await admin.post('/team', { code: 'support', name: 'Support' });
        const teamID = team.body.data.id;
        const ticketTag = await admin.post('/ticket-tag', { label: 'Pay', slug: 'pay' });

        await admin.post(`/team/member/${teamID}`, { accountID: agent.account.id });
        await admin.patch(`/ticket/${ticketID}`, {
            assignedAccountID: agent.account.id,
            priority: TicketPriority.High,
            teamID,
            ticketTagIDList: [ticketTag.body.data.id],
            type: TicketType.Bug
        });

        const { number } = await readTicket(admin, ticketID);
        const filterList = [
            '',
            `organizationID=${acme}`,
            `requesterID=${member.account.id}`,
            `teamID=${teamID}`,
            'teamID=mine',
            `assignee=${agent.account.id}`,
            'assignee=mine',
            'assignee=unassigned',
            `ticketTagID=${ticketTag.body.data.id}`,
            'search=Payroll',
            `search=%23${number}`,
            'search=%25',
            `status=${TicketStatus.Open}`,
            'status=active',
            `priority=${TicketPriority.High}`,
            `type=${TicketType.Bug}`,
            'page=2&limit=1'
        ];
        const own = await createTicket(rival.client, { organizationID: rivalOrganization, subject: 'Rival ticket' });

        /** The IDs `client` gets for each filter, and how many the API says there are. */
        async function resultList(client: Client) {
            const results: { filter: string; idList: string[]; total: number }[] = [];

            for (const filter of filterList) {
                const { body } = await client.get(`/ticket?${filter}`);

                results.push({
                    filter,
                    idList: body.data.data.map(({ id }: { id: string }) => id),
                    total: body.data.total
                });
            }

            return results;
        }

        const stranger = await resultList(rival.client);

        expect(stranger.flatMap(({ idList }) => idList).filter((id) => id !== own)).toEqual([]);
        expect(stranger.filter(({ total }) => total > 1)).toEqual([]);

        /** Joining Acme as a member adds only the tickets the rival requests there. */
        await addMember(harness, rival.account.id, acme, AccountRole.OrganizationMember);

        const joined = await resultList(rival.client);

        expect(joined.flatMap(({ idList }) => idList).filter((id) => id !== own)).toEqual([]);
        expect(joined.filter(({ total }) => total > 1)).toEqual([]);
        expect((await owner.client.get(`/ticket?organizationID=${rivalOrganization}`)).body.data.total).toBe(0);
    });

    it('K6. emails a removed member nothing more about the tickets they opened', async () => {
        const { acme, admin, member, owner, ticketID } = await scene();
        const subject = /Payroll is wrong/;

        const sentToMember = () => harness.mailbox.emails.filter(({ to }) => to.includes(member.account.email));

        /** The receipt, then the staff reply: what they get while still a member. */
        await createReply(admin, ticketID, 'Looking into it.');
        await harness.mailbox.waitFor({ subject, to: member.account.email });
        await harness.mailbox.waitFor({ subject, to: member.account.email });
        await owner.client.delete(`/organization/${acme}/member/${member.account.id}`);

        const before = sentToMember().length;

        await createReply(admin, ticketID, 'Found it.');
        await admin.patch(`/ticket/${ticketID}`, { status: TicketStatus.Resolved });
        await backdateStatus(harness, ticketID, 8);
        await harness.app.get(TicketService).applyTimers();

        /** A later email to someone else shows the queue has been worked through. */
        await createTicket(admin, { organizationID: acme, requesterID: owner.account.id, subject: 'Marker' });
        await harness.mailbox.waitFor({ subject: /Marker/, to: owner.account.email });

        expect((await readTicket(admin, ticketID)).status).toBe(TicketStatus.Closed);
        expect(sentToMember()).toHaveLength(before);
    });

    it('K7. leaves a deactivated organization readable but unchangeable to its own people', async () => {
        const { acme, admin, attachmentID, member, owner, ticketID } = await scene();
        const organization = `/organization/${acme}`;

        expect((await owner.client.delete(organization)).status).toBe(200);

        for (const client of [member.client, owner.client]) {
            expect((await client.get(organization)).status).toBe(200);
            expect((await client.get(`/ticket/${ticketID}`)).status).toBe(200);
            expect((await client.get(`/asset/${attachmentID}`)).status).toBe(302);
        }

        const before = await readTicket(admin, ticketID);

        await expectRefused([
            ['reply', () => member.client.submit(`/ticket/message/${ticketID}`, { body: 'Hi' }, 'files'), 403],
            ['close', () => member.client.patch(`/ticket/${ticketID}`, { status: TicketStatus.Closed }), 403],
            ['open', () => member.client.post('/ticket', { body: 'Hi', organizationID: acme, subject: 'Hi' }), 404],
            ['rename', () => owner.client.patch(organization, { name: 'Back' }), 403],
            [
                'promote',
                () =>
                    owner.client.patch(`${organization}/member/${member.account.id}`, {
                        role: AccountRole.OrganizationAdmin
                    }),
                403
            ],
            ['remove', () => owner.client.delete(`${organization}/member/${member.account.id}`), 403],
            [
                'invite',
                () =>
                    owner.client.post(`/invitation/organization/${acme}`, {
                        invitedEmail: 'late@example.com',
                        role: AccountRole.OrganizationMember
                    }),
                403
            ]
        ]);

        expect(await readTicket(admin, ticketID)).toEqual(before);
        await createReply(admin, ticketID, 'Staff can still answer.');
    });

    it('K8. ends a deactivated account’s session at once, for a customer and for an agent', async () => {
        const { acme, admin, agent, member, ticketID } = await scene();
        const routeList = [`/ticket/${ticketID}`, '/ticket', `/organization/${acme}`, '/organization'];

        for (const { account, client } of [member, agent]) {
            for (const path of routeList) {
                expect([account.email, path, (await client.get(path)).status]).toEqual([account.email, path, 200]);
            }

            expect((await admin.patch(`/account/admin/${account.id}/deactivate`)).status).toBe(200);

            await expectRefused(
                routeList.map((path): Attempt => [`${account.email} reads ${path}`, () => client.get(path), 401])
            );
        }
    });

    it('K9. ends an agent’s platform access when the role is removed, in the same session, and restores it when given back', async () => {
        const { admin, agent, ticketID } = await scene();
        const team = await admin.post('/team', { code: 'support', name: 'Support' });
        const teamID = team.body.data.id;

        await admin.post(`/team/member/${teamID}`, { accountID: agent.account.id });

        const routeList = [`/ticket/${ticketID}`, '/ticket', '/team/mine', `/team/${teamID}`];

        await expectRefused(routeList.map((path): Attempt => [`before: ${path}`, () => agent.client.get(path), 200]));

        await giveRole(admin, agent.account.id, null);

        await expectRefused(routeList.map((path): Attempt => [`removed: ${path}`, () => agent.client.get(path), 403]));

        await giveRole(admin, agent.account.id, AccountRole.PlatformAgent);

        await expectRefused(
            routeList.map((path): Attempt => [`given back: ${path}`, () => agent.client.get(path), 200])
        );

        /** Losing the role also took the agent out of its teams, and giving it back does not put them back. */
        expect((await agent.client.get('/team/mine')).body.data).toEqual([]);
    });

    it('K10. never returns an internal note’s text to a customer or an organization admin', async () => {
        const { admin, member, owner, ticketID } = await scene();
        const note = 'INTERNAL-NOTE-CANARY-9c4e';

        await createReply(admin, ticketID, note, { isInternal: 'true' });
        await createReply(admin, ticketID, 'A reply anyone on the ticket can read.');

        for (const { client } of [member, owner]) {
            const read = await client.get(`/ticket/${ticketID}`);

            expect(read.status).toBe(200);
            expect(read.body.data.messageList.map(({ body }: { body: string }) => body)).toEqual([
                'Something is wrong.',
                'Attached.',
                'A reply anyone on the ticket can read.'
            ]);
            expect(JSON.stringify(read.body)).not.toContain(note);

            for (const search of [note, 'INTERNAL', 'CANARY', 'Payroll']) {
                const found = await client.get(`/ticket?search=${search}`);

                expect(found.status).toBe(200);
                expect(JSON.stringify(found.body)).not.toContain(note);
            }

            expect((await client.get(`/ticket?search=${note}`)).body.data.total).toBe(0);
            expect((await client.get('/ticket?search=Payroll')).body.data.total).toBe(1);
            expect(JSON.stringify((await client.get('/ticket')).body)).not.toContain(note);
        }

        /** Staff do see the note when they read the ticket, and a search never looks inside messages. */
        expect((await readTicket(admin, ticketID)).messageList.map(({ body }: { body: string }) => body)).toContain(
            note
        );
        expect((await admin.get(`/ticket?search=${note}`)).body.data.total).toBe(0);
    });
});
