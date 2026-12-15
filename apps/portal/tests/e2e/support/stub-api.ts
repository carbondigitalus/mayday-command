// Core Modules
import { createServer, IncomingMessage, Server, ServerResponse } from 'http';

// Custom Modules
import { appURL, stubAPIPort, validEmailCode, validMFACode } from './constants';

/** What the stub remembers between requests. */
interface StubState {
    /** Whether the install has its platform:admin. False is a fresh install, which first-run setup is for. */
    adminExists: boolean;
    /** The departments listed, with any a spec has created. */
    departments: Record<string, unknown>[];
    /** The listed account's role, once a spec gives it one. */
    listedRole?: string;
    /** IDs of the departments the listed account belongs to. */
    memberOf: string[];
    /** IDs of the departments the signed-in account belongs to. */
    myDepartments: string[];
    /** The tags a spec has created. */
    tags: Record<string, unknown>[];
    /** The tickets a spec has created, each with its messages and events. */
    tickets: StubTicket[];
    /** How long every answer but a test endpoint's waits, in milliseconds, so a spec can see a page while it loads. */
    delayMS: number;
    /** Whether the signed-in account belongs to an organization. False is an account that still has to make one. */
    hasOrganization: boolean;
    /** Whether the organization and the account have a pending invitation each. */
    hasPendingInvitations: boolean;
    /** Whether the signed-in account has verified its email. False is an account that is held at the verify step. */
    isEmailVerified: boolean;
    /** The role the signed-in account holds in its organization. */
    organizationRole: string;
    /** The signed-in account's role, if it has one. */
    role?: string;
}

/** A ticket as the stub keeps it. */
interface StubTicket {
    assignedAccount: Record<string, unknown> | null;
    assignedDepartment: Record<string, unknown> | null;
    createdOn: string;
    eventList: Record<string, unknown>[];
    id: string;
    messageList: Record<string, unknown>[];
    number: number;
    organization: Record<string, unknown>;
    priority: string;
    requester: Record<string, unknown>;
    status: string;
    subject: string;
    tagList: Record<string, unknown>[];
    type: string;
    updatedOn: string;
}

/** One request the stub received, so a test can check what the browser actually sent. */
export interface RecordedRequest {
    body: Record<string, unknown>;
    method: string;
    path: string;
}

/**
 * A stand-in for the Mayday Command API that answers only what the login and register pages and the
 * dashboard's account load call, so the browser tests need no database, email or shared dev data.
 * Which answer comes back is picked by the email in the request.
 *
 * Login:
 *
 * - `locked@...`    an account lockout (429, with `retryAfterSeconds`)
 * - `throttled@...` an IP throttle (429, the throttler's raw wording, `Retry-After` header)
 * - `mfa@...`       the password is right but a second factor is due
 * - anything else   logs in, unless the password is `Wrong-Password-1!`
 *
 * Register:
 *
 * - `taken@...`     the email already has an account (403, as the API answers a duplicate)
 * - anything else   creates the account and returns an email verification token
 *
 * Forgot password:
 *
 * - `throttled@...` an IP throttle (429, the throttler's raw wording, `Retry-After` header)
 * - anything else   the API's one answer, sent whether or not the email has an account
 *
 * Reset password, picked by the reset token instead:
 *
 * - `stale-token`   no longer the account's current link (403)
 * - anything else   sets the password and signs the account in
 *
 * Email verification, picked by the verification token instead:
 *
 * - confirm         accepts {@link validEmailCode}, and answers any other code as the API does a wrong one (400)
 * - resend          `cooldown-token` is still in its resend wait (429, with `retryAfterSeconds`); any other token
 *                   gets a fresh code and the new token `verify-token-2`
 *
 * First-run setup, picked by the stub's {@link StubState} instead:
 *
 * - `GET /account/setup-admin`   `setupRequired` is true while `adminExists` is false. The proxy asks this on every
 *                                page request.
 * - `POST /account/setup-admin`  refused (409) while `adminExists` is true; `taken@...` is an email already used
 *                                (403); anything else creates the admin, sets `adminExists`, and returns an email
 *                                verification token
 *
 * `POST /__account` (`{ hasOrganization, hasPendingInvitations, isEmailVerified, organizationRole }`) sets who the
 * signed-in account is in its organization: the role it holds there (`organization:member` to start), whether it has
 * an organization at all (true to start), whether its email is verified (true to start), and whether `GET /invitation/account` and `GET /invitation/organization/:id` list a pending
 * invitation (false to start). It isn't recorded. `POST /__ticket` (`{ isAssignedToMe, status }`) adds a ticket, in the first department, with a customer
 * message that has an attachment, a reply from an agent, and an event, in that status (`open` to start), and answers
 * its ID, assigned to the signed-in account when `isAssignedToMe` is true. `POST /__reset-tickets` empties the tickets. Neither is recorded.
 *
 * `POST /__delay` (`{ delayMS }`) makes every answer but a test endpoint's wait that long, so a spec can see a page
 * while it loads; 0, the start, turns it off. It isn't recorded.
 *
 * Invitation preview, picked by the invitation token:
 *
 * - `POST /invitation/preview`  `valid-invitation` answers who invited whom, to what; any other token is an
 *                               invitation that is no longer valid (404)
 *
 * `adminExists` starts true, so every spec but setup's sees an installed portal. A spec switches it with
 * `POST /__admin-exists` (`{ adminExists }`), which isn't recorded.
 *
 * `POST /account/` returns {@link signedInAccount}, so the dashboard a login lands on renders instead of
 * sending the browser back to `/login`. It has no role unless a spec gives it one with `POST /__role` (`{ role }`),
 * which isn't recorded.
 *
 * `POST /__reset-departments` puts the departments, and who belongs to them, back to how they started. It isn't
 * recorded.
 *
 * Account administration, whatever the role, since the portal's own access check is what's under test:
 *
 * - `GET /account/admin`            one page holding {@link listedAccount}; with `isPlatformStaff=true`, empty until it
 *                                   has a platform role
 * - `GET /account/admin/account-9`  {@link listedAccount}
 * - `PATCH /account/admin/account-9/role`  gives it that role
 *
 * Departments, which start as {@link listedDepartment} alone:
 *
 * - `GET /department`   every department
 * - `GET /department/mine`  the active ones the signed-in account belongs to, by name; that's {@link listedDepartment}
 *                            until a member request names {@link signedInPerson}
 * - `POST /department`  adds the department, active and with no members, to that list
 * - `GET` and `PATCH /department/:id`  reads or updates one, with its `accountList`
 * - `POST` and `DELETE /department/member/:id`  adds the account named by `accountID` to it, or removes it; any but
 *                                                the signed-in one is {@link listedAccount}
 *
 * Tags, which start empty:
 *
 * - `GET /tag` and `POST /tag`  lists them, or adds one on no tickets
 * - `GET`, `PATCH` and `DELETE /tag/:id`  reads, updates or deletes one
 *
 * Tickets, which start empty. The signed-in account is the requester and the actor of every change. Multipart bodies
 * are recorded with their text fields, and the names of their files under `files`:
 *
 * - `GET /organization/:id`            the organization, with its logo
 * - `GET /organization`                one organization, {@link signedInAccount}'s, and `/organization/:id/member` its
 *                                      members
 * - `GET /ticket` and `GET /ticket/:id`  the tickets, or one with its messages and events. The list is filtered by
 *                                      `status`, which may be `active` for every status but closed and locked, and by
 *                                      `departmentID`, which may be `mine`, and by `assignee`, which may be `mine`
 *                                      (the signed-in account), `unassigned` or an account ID; the other filters are
 *                                      ignored
 * - `POST /ticket`                     opens a ticket with its first message
 * - `POST /ticket/message/:id`         adds a reply, or an internal note when `isInternal` is `'true'`
 * - `PATCH /ticket/:id`                changes the status, priority, type, department, assignee or tags, recording an
 *                                      event for each
 */
export function startStubAPI(port: number = stubAPIPort, portalURL: string = appURL): Promise<Server> {
    const requests: RecordedRequest[] = [];
    const state: StubState = {
        adminExists: true,
        delayMS: 0,
        hasOrganization: true,
        hasPendingInvitations: false,
        isEmailVerified: true,
        organizationRole: 'organization:member',
        departments: [{ ...listedDepartment }],
        memberOf: [],
        myDepartments: [listedDepartment.id],
        tags: [],
        tickets: []
    };

    const server = createServer((req, res) => {
        /** A browser that leaves while an answer is delayed closes the request, and reading its body then throws. That
         * is the browser leaving, not a fault in the stub, so only a request that is still open rethrows. */
        handle(req, res, requests, state, portalURL).catch((error: unknown) => {
            if (!req.destroyed) {
                throw error;
            }
        });
    });

    return new Promise((resolve) => {
        server.listen(port, () => resolve(server));
    });
}

/** The request's body as an object. A multipart body is read field by field, a repeated field becoming a list, and
 * its files are reduced to their names, under `files`. */
async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
    const chunks: Buffer[] = [];

    for await (const chunk of req) {
        chunks.push(chunk as Buffer);
    }

    const text = Buffer.concat(chunks).toString('latin1');
    const boundary = /boundary=(?:"([^"]+)"|([^;]+))/.exec(req.headers['content-type'] ?? '');

    if (!boundary) {
        return text ? (JSON.parse(text) as Record<string, unknown>) : {};
    }

    const body: Record<string, unknown> = {};

    text.split(`--${boundary[1] ?? boundary[2]}`).forEach((part) => {
        const [head, ...rest] = part.split('\r\n\r\n');
        const name = /name="([^"]*)"/.exec(head);
        const file = /filename="([^"]*)"/.exec(head);

        if (!name) {
            return;
        }

        if (file) {
            body.files = [...((body.files as string[] | undefined) ?? []), file[1]];
            return;
        }

        const value = rest.join('\r\n\r\n').replace(/\r\n$/, '');

        body[name[1]] = name[1] in body ? [body[name[1]], value].flat() : value;
    });

    return body;
}

/** The API answers every response in `{ data }`, except errors, which carry their fields at the top. */
function send(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
    res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
    res.end(JSON.stringify(body));
}

/** The uploaded logo of the signed-in account's organization, one pixel of PNG. */
const logoID = 'logo-1';
const logoImage = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpWqwAAAABJRU5ErkJggg==',
    'base64'
);

/** The account `POST /account/` returns: email verified and, until a spec says otherwise, in one organization, so
 * no onboarding step covers the dashboard. */
const signedInAccount = {
    email: 'member@example.com',
    firstName: 'Jane',
    id: 'account-1',
    lastName: 'Doe',
    membershipList: [] as Record<string, unknown>[],
    verifications: { email: { provider: 'otp', status: 'verified', verifiedOn: null } }
};

/** The organization's membership of the signed-in account, in this role. */
function signedInMembership(role: string): Record<string, unknown> {
    return {
        organization: { id: 'organization-1', isActive: true, logo: { id: 'logo-1' }, name: 'Example Organization' },
        role
    };
}

/** A pending invitation to the organization, as the API lists it. */
const pendingInvitation = {
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    id: 'invitation-1',
    invitedBy: { firstName: 'Sam', id: 'account-9', lastName: 'Listed' },
    invitedEmail: 'invited@example.com',
    organization: { id: 'organization-1', name: 'Example Organization' },
    role: 'organization:member',
    status: 'pending'
};

/** The one account the admin area finds. */
const listedAccount = {
    email: 'listed@example.com',
    firstName: 'Sam',
    id: 'account-9',
    isActive: true,
    lastName: 'Listed',
    membershipList: []
};

/** The statuses of a finished ticket, which the `active` status filter leaves out. */
const finishedStatuses = ['closed', 'locked'];

/** The one department there is before a spec creates another. */
const listedDepartment = {
    code: 'buildings',
    id: 'department-1',
    isActive: true,
    memberCount: 3,
    name: 'Buildings'
};

/** The organization the signed-in account belongs to. */
const listedOrganization = { id: 'organization-1', name: 'Example Organization' };

/** What the stub shows of an account that made a change or wrote a message. */
const signedInPerson = { firstName: 'Jane', id: 'account-1', lastName: 'Doe' };

/** A message as the API returns it, from a request body. */
function stubMessage(body: Record<string, unknown>, id: string, createdOn: string): Record<string, unknown> {
    const fileNames = (body.files as string[] | undefined) ?? [];

    return {
        attachmentList: fileNames.map((fileName, index) => ({
            contentType: 'text/plain',
            fileName,
            id: `${id}-asset-${index + 1}`,
            size: 12
        })),
        author: signedInPerson,
        body: body.body,
        createdOn,
        id,
        isInternal: body.isInternal === 'true'
    };
}

/** Opens a ticket for the signed-in account with its first message, and adds it to the stub's tickets. */
function createTicket(state: StubState, body: Record<string, unknown>): StubTicket {
    const now = new Date().toISOString();
    const created: StubTicket = {
        assignedAccount: null,
        assignedDepartment: state.departments.find((candidate) => candidate.id === body.departmentID) ?? null,
        createdOn: now,
        eventList: [{ actor: signedInPerson, createdOn: now, id: 'event-1', type: 'created' }],
        id: `ticket-${state.tickets.length + 1}`,
        messageList: [stubMessage(body, 'message-1', now)],
        number: state.tickets.length + 1,
        organization: listedOrganization,
        priority: String(body.priority ?? 'normal'),
        requester: { ...signedInPerson, email: signedInAccount.email },
        status: 'open',
        subject: String(body.subject ?? ''),
        tagList: [],
        type: String(body.type ?? 'general'),
        updatedOn: now
    };

    state.tickets.push(created);

    return created;
}

/** Applies a ticket update the way the API does, with an event for each change. */
function changeTicket(ticket: StubTicket, body: Record<string, unknown>, state: StubState) {
    const now = new Date().toISOString();
    const record = (type: string, fromValue: unknown, toValue: unknown, labels: Record<string, unknown> = {}) =>
        ticket.eventList.push({
            actor: signedInPerson,
            createdOn: now,
            fromValue,
            id: `event-${ticket.eventList.length + 1}`,
            toValue,
            type,
            ...labels
        });

    (['status', 'priority', 'type'] as const).forEach((field) => {
        if (typeof body[field] === 'string' && body[field] !== ticket[field]) {
            record(`${field}-changed`, ticket[field], body[field]);
            ticket[field] = body[field];
        }
    });

    if (body.departmentID !== undefined) {
        const department = state.departments.find((candidate) => candidate.id === body.departmentID) ?? null;

        record('department-changed', ticket.assignedDepartment?.id ?? null, body.departmentID, {
            fromLabel: ticket.assignedDepartment?.name ?? null,
            toLabel: department?.name ?? null
        });
        ticket.assignedDepartment = department;
    }

    if (body.assignedAccountID !== undefined) {
        const assignee = body.assignedAccountID ? signedInPerson : null;

        record('account-changed', ticket.assignedAccount?.id ?? null, body.assignedAccountID, {
            fromLabel: ticket.assignedAccount ? 'Jane Doe' : null,
            toLabel: assignee ? 'Jane Doe' : null
        });
        ticket.assignedAccount = assignee;
    }

    if (Array.isArray(body.tagIDList)) {
        ticket.tagList = state.tags.filter((tag) => (body.tagIDList as unknown[]).includes(tag.id));
    }

    ticket.updatedOn = now;
}

async function handle(
    req: IncomingMessage,
    res: ServerResponse,
    requests: RecordedRequest[],
    state: StubState,
    portalURL: string
) {
    const path = (req.url ?? '/').split('?')[0].replace(/\/+$/, '') || '/';

    if (state.delayMS && !path.startsWith('/__') && req.method !== 'OPTIONS') {
        await new Promise((resolve) => setTimeout(resolve, state.delayMS));
    }

    // the portal runs on another origin, so every API call is cross-origin and carries credentials
    res.setHeader('Access-Control-Allow-Origin', portalURL);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'DELETE,GET,PATCH,POST,OPTIONS');
    // as the real API does, so the browser lets the portal read how long a throttled client must wait
    res.setHeader('Access-Control-Expose-Headers', 'Retry-After');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    /** The listed account as it now is. */
    const account = { ...listedAccount, role: state.listedRole };

    /** The department with `id`, with its members. */
    const departmentWithMembers = (id: string) => {
        const department = state.departments.find((candidate) => candidate.id === id);

        return department && { ...department, accountList: state.memberOf.includes(id) ? [account] : [] };
    };

    /** The ticket a message is being added to, if this is such a request. */
    const ticketMessage = state.tickets.find((candidate) => `/ticket/message/${candidate.id}` === path);

    /** The ticket at this path, if there is one. */
    const ticket = state.tickets.find((candidate) => `/ticket/${candidate.id}` === path);

    /** The tag at this path, if there is one. */
    const tag = state.tags.find((candidate) => `/tag/${String(candidate.id)}` === path);

    if (req.method === 'GET') {
        /** As the API does, send the browser on to storage, here the same stub by its other host name. */
        if (path === `/asset/${logoID}`) {
            res.writeHead(302, { Location: `http://127.0.0.1:${req.socket.localPort}/__storage/logo.png` });
            res.end();
            return;
        }

        if (path === '/__storage/logo.png') {
            res.writeHead(200, { 'Content-Type': 'image/png' });
            res.end(logoImage);
            return;
        }

        if (path === '/tag') {
            return send(res, 200, { data: state.tags });
        }

        if (tag) {
            return send(res, 200, { data: tag });
        }

        if (path === '/__requests') {
            return send(res, 200, requests);
        }

        if (path === '/account/setup-admin') {
            return send(res, 200, { data: { setupRequired: !state.adminExists } });
        }

        if (path === '/account/admin') {
            const isStaffOnly = new URL(req.url ?? '/', appURL).searchParams.get('isPlatformStaff') === 'true';
            const data = isStaffOnly && !state.listedRole?.startsWith('platform:') ? [] : [account];

            return send(res, 200, { data: { data, page: 1, total: data.length } });
        }

        if (path === `/account/admin/${listedAccount.id}`) {
            return send(res, 200, { data: account });
        }

        if (path === '/department') {
            return send(res, 200, { data: state.departments });
        }

        if (path === '/department/mine') {
            const data = state.departments
                .filter((department) => department.isActive && state.myDepartments.includes(String(department.id)))
                .map(({ code, id, name }) => ({ code, id, name }))
                .sort((first, second) => String(first.name).localeCompare(String(second.name)));

            return send(res, 200, { data });
        }

        if (path === '/organization') {
            return send(res, 200, { data: state.hasOrganization ? [listedOrganization] : [] });
        }

        if (path === `/organization/${listedOrganization.id}`) {
            return send(res, 200, {
                data: { ...listedOrganization, isActive: true, logo: { id: logoID } }
            });
        }

        if (path === `/invitation/organization/${listedOrganization.id}` || path === '/invitation/account') {
            return send(res, 200, { data: state.hasPendingInvitations ? [pendingInvitation] : [] });
        }

        if (path === `/organization/${listedOrganization.id}/member`) {
            return send(res, 200, { data: [{ ...signedInPerson, email: signedInAccount.email }, account] });
        }

        if (path === '/ticket') {
            const { searchParams } = new URL(req.url ?? '/', appURL);
            const assignee = searchParams.get('assignee');
            const departmentID = searchParams.get('departmentID');
            const status = searchParams.get('status');

            const data = state.tickets
                .filter((candidate) => {
                    const candidateDepartmentID = String(candidate.assignedDepartment?.id);

                    const candidateAssigneeID = candidate.assignedAccount ? String(candidate.assignedAccount.id) : null;

                    return (
                        (!assignee ||
                            (assignee === 'unassigned'
                                ? candidateAssigneeID === null
                                : candidateAssigneeID === (assignee === 'mine' ? signedInPerson.id : assignee))) &&
                        (!status ||
                            (status === 'active'
                                ? !finishedStatuses.includes(candidate.status)
                                : candidate.status === status)) &&
                        (!departmentID ||
                            (departmentID === 'mine'
                                ? state.myDepartments.includes(candidateDepartmentID)
                                : candidateDepartmentID === departmentID))
                    );
                })
                .map((candidate) => ({ ...candidate, eventList: undefined, messageList: undefined }));

            return send(res, 200, { data: { data, page: 1, total: data.length } });
        }

        if (ticket) {
            return send(res, 200, { data: ticket });
        }

        const department = departmentWithMembers(path.replace('/department/', ''));

        if (department) {
            return send(res, 200, { data: department });
        }

        res.writeHead(404);
        res.end();
        return;
    }

    const body = await readBody(req);

    if (path === '/__admin-exists') {
        state.adminExists = body.adminExists === true;
        res.writeHead(204);
        res.end();
        return;
    }

    if (path === '/__reset-departments') {
        state.departments = [{ ...listedDepartment }];
        state.memberOf = [];
        state.myDepartments = [listedDepartment.id];
        res.writeHead(204);
        res.end();
        return;
    }

    if (path === '/__account') {
        state.hasOrganization = body.hasOrganization !== false;
        state.hasPendingInvitations = body.hasPendingInvitations === true;
        state.isEmailVerified = body.isEmailVerified !== false;
        state.organizationRole =
            typeof body.organizationRole === 'string' ? body.organizationRole : 'organization:member';
        res.writeHead(204);
        res.end();
        return;
    }

    if (path === '/__delay') {
        state.delayMS = typeof body.delayMS === 'number' ? body.delayMS : 0;
        res.writeHead(204);
        res.end();
        return;
    }

    if (path === '/__reset-tickets') {
        state.tickets = [];
        res.writeHead(204);
        res.end();
        return;
    }

    if (path === '/__ticket') {
        const created = createTicket(state, {
            body: 'The printer on the second floor will not print.',
            departmentID: listedDepartment.id,
            files: ['printer-log.txt'],
            subject: 'Printer will not print'
        });

        changeTicket(
            created,
            {
                assignedAccountID: body.isAssignedToMe === true ? signedInPerson.id : undefined,
                status: typeof body.status === 'string' ? body.status : 'open'
            },
            state
        );
        created.messageList.push({
            ...stubMessage({ body: 'We are looking into it.' }, 'message-2', created.createdOn),
            author: { firstName: 'Sam', id: 'account-9', lastName: 'Agent' }
        });

        return send(res, 201, { data: { id: created.id } });
    }

    if (path === '/__role') {
        state.role = typeof body.role === 'string' ? body.role : undefined;
        res.writeHead(204);
        res.end();
        return;
    }

    requests.push({ body, method: req.method ?? '', path });

    if (path === '/account') {
        return send(res, 201, {
            data: {
                ...signedInAccount,
                membershipList: state.hasOrganization ? [signedInMembership(state.organizationRole)] : [],
                role: state.role,
                verifications: state.isEmailVerified ? signedInAccount.verifications : {}
            }
        });
    }

    if (path === '/ticket') {
        const created = createTicket(state, body);

        return send(res, 201, { data: created });
    }

    if (ticketMessage) {
        const now = new Date().toISOString();

        ticketMessage.messageList.push(stubMessage(body, `message-${ticketMessage.messageList.length + 1}`, now));
        ticketMessage.updatedOn = now;

        return send(res, 201, { data: ticketMessage });
    }

    if (ticket && req.method === 'PATCH') {
        changeTicket(ticket, body, state);

        return send(res, 200, { data: ticket });
    }

    if (path === '/tag') {
        const created = { ...body, id: `tag-${state.tags.length + 1}`, ticketCount: 0 };

        state.tags.push(created);

        return send(res, 201, { data: created });
    }

    if (tag) {
        if (req.method === 'DELETE') {
            state.tags = state.tags.filter((candidate) => candidate !== tag);

            return send(res, 200, { data: { status: 'success' } });
        }

        Object.assign(tag, body);

        return send(res, 200, { data: tag });
    }

    if (path === `/account/admin/${listedAccount.id}/role`) {
        state.listedRole = String(body.role);

        return send(res, 200, { data: { id: listedAccount.id, role: state.listedRole } });
    }

    if (path.startsWith('/department/member/')) {
        const departmentID = path.replace('/department/member/', '');
        const isSignedIn = body.accountID === signedInPerson.id;
        const members = (isSignedIn ? state.myDepartments : state.memberOf).filter((id) => id !== departmentID);

        if (req.method === 'POST') {
            members.push(departmentID);
        }

        if (isSignedIn) {
            state.myDepartments = members;
        } else {
            state.memberOf = members;
        }

        return send(res, 200, { data: { status: 'success' } });
    }

    if (req.method === 'PATCH' && path.startsWith('/department/')) {
        const department = state.departments.find((candidate) => `/department/${String(candidate.id)}` === path);

        if (department) {
            Object.assign(department, body);

            return send(res, 200, { data: department });
        }
    }

    if (path === '/department') {
        const department = {
            ...body,
            id: `department-${state.departments.length + 1}`,
            isActive: true,
            memberCount: 0
        };

        state.departments.push(department);

        return send(res, 201, { data: department });
    }

    if (path === '/account/login') {
        const email = String(body.email ?? '');

        if (email.startsWith('locked@')) {
            return send(res, 429, {
                message: 'Too many incorrect passwords. Please try again in 1 minutes.',
                retryAfterSeconds: 4,
                statusCode: 429
            });
        }

        if (email.startsWith('throttled@')) {
            return send(
                res,
                429,
                { message: 'ThrottlerException: Too Many Requests', statusCode: 429 },
                { 'Retry-After': '840' }
            );
        }

        if (body.password === 'Wrong-Password-1!') {
            return send(res, 403, { error: 'Forbidden', message: 'Email or password incorrect.', statusCode: 403 });
        }

        if (email.startsWith('mfa@')) {
            return send(res, 201, {
                data: {
                    destination: 'm***@example.com',
                    method: 'email',
                    mfaRequired: true,
                    mfaToken: 'token-1',
                    resendAvailableAt: new Date(Date.now() + 60 * 1000).toISOString()
                }
            });
        }

        return send(res, 201, { data: { status: 'success' } });
    }

    if (path === '/account/register') {
        if (String(body.email ?? '').startsWith('taken@')) {
            return send(res, 403, {
                error: 'Forbidden',
                message: 'User already exists. Please register with a new email address or reset your password.',
                statusCode: 403
            });
        }

        return send(res, 201, {
            data: {
                account: { email: body.email, firstName: body.firstName, id: 'account-2', lastName: body.lastName },
                emailVerificationToken: 'verify-token'
            }
        });
    }

    if (path === '/account/setup-admin') {
        if (state.adminExists) {
            return send(res, 409, {
                error: 'Conflict',
                message: 'This install already has an admin.',
                statusCode: 409
            });
        }

        if (String(body.email ?? '').startsWith('taken@')) {
            return send(res, 403, {
                error: 'Forbidden',
                message: 'An account already uses this email address.',
                statusCode: 403
            });
        }

        state.adminExists = true;

        return send(res, 201, { data: { emailVerificationToken: 'verify-token', status: 'success' } });
    }

    if (path === '/account/password-reset') {
        if (body.token === 'stale-token') {
            return send(res, 403, {
                error: 'Forbidden',
                message: 'This reset link is no longer valid. Try forgot password again.',
                statusCode: 403
            });
        }

        return send(res, 200, { data: { status: 'success' } });
    }

    if (path === '/account/password-forgot') {
        if (String(body.email ?? '').startsWith('throttled@')) {
            return send(
                res,
                429,
                { message: 'ThrottlerException: Too Many Requests', statusCode: 429 },
                { 'Retry-After': '840' }
            );
        }

        return send(res, 201, {
            data: { message: 'If an account exists for that email, please check your inbox for instructions.' }
        });
    }

    if (path === '/verification/email/confirm') {
        if (body.oneTimePasscode === validEmailCode) {
            return send(res, 201, { data: { message: 'Your email address has been verified.' } });
        }

        return send(res, 400, {
            error: 'Bad Request',
            message: 'Incorrect code. 4 attempts remaining.',
            statusCode: 400
        });
    }

    if (path === '/verification/email/resend') {
        if (body.emailVerificationToken === 'cooldown-token') {
            return send(res, 429, {
                message: 'Please wait 42 seconds before requesting another code.',
                retryAfterSeconds: 42,
                statusCode: 429
            });
        }

        return send(res, 201, {
            data: {
                emailVerificationToken: 'verify-token-2',
                resendAvailableAt: new Date(Date.now() + 60 * 1000).toISOString()
            }
        });
    }

    if (path === '/mfa/verify') {
        if (body.oneTimePasscode === validMFACode) {
            return send(res, 201, { data: { status: 'success' } });
        }

        return send(res, 403, { message: 'Incorrect code. 4 attempts remaining.', statusCode: 403 });
    }

    if (path === '/mfa/resend') {
        return send(res, 201, {
            data: {
                mfaToken: 'token-2',
                resendAvailableAt: new Date(Date.now() + 60 * 1000).toISOString()
            }
        });
    }

    if (path === '/invitation/preview') {
        if (body.invitationToken === 'valid-invitation') {
            return send(res, 201, {
                data: {
                    invitedEmail: 'invited@example.com',
                    inviterFirstName: 'Jane',
                    inviterLastName: 'Doe',
                    organizationName: 'Acme Corp',
                    role: 'organization:member'
                }
            });
        }

        return send(res, 404, {
            error: 'Not Found',
            message: 'This invitation is no longer valid.',
            statusCode: 404
        });
    }

    if (path === '/invitation/accept') {
        return send(res, 201, { data: {} });
    }

    return send(res, 404, { message: `The stub API has no ${path}.`, statusCode: 404 });
}
