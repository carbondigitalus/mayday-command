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
    /** The tags a spec has created. */
    tags: Record<string, unknown>[];
    /** The signed-in account's role, if it has one. */
    role?: string;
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
 * `adminExists` starts true, so every spec but setup's sees an installed portal. A spec switches it with
 * `POST /__admin-exists` (`{ adminExists }`), which isn't recorded.
 *
 * `POST /account/` returns {@link signedInAccount}, so the dashboard a login lands on renders instead of
 * sending the browser back to `/login`. It has no role unless a spec gives it one with `POST /__role` (`{ role }`),
 * which isn't recorded.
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
 * - `POST /department`  adds the department, active and with no members, to that list
 * - `GET` and `PATCH /department/:id`  reads or updates one, with its `accountList`
 * - `POST` and `DELETE /department/member/:id`  adds {@link listedAccount} to it, or removes it
 *
 * Tags, which start empty:
 *
 * - `GET /tag` and `POST /tag`  lists them, or adds one on no tickets
 * - `GET`, `PATCH` and `DELETE /tag/:id`  reads, updates or deletes one
 */
export function startStubAPI(): Promise<Server> {
    const requests: RecordedRequest[] = [];
    const state: StubState = { adminExists: true, departments: [{ ...listedDepartment }], memberOf: [], tags: [] };

    const server = createServer((req, res) => {
        void handle(req, res, requests, state);
    });

    return new Promise((resolve) => {
        server.listen(stubAPIPort, () => resolve(server));
    });
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
    const chunks: Buffer[] = [];

    for await (const chunk of req) {
        chunks.push(chunk as Buffer);
    }

    const text = Buffer.concat(chunks).toString();

    return text ? (JSON.parse(text) as Record<string, unknown>) : {};
}

/** The API answers every response in `{ data }`, except errors, which carry their fields at the top. */
function send(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
    res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
    res.end(JSON.stringify(body));
}

/** The account `POST /account/` returns: email verified and in one organization, so no onboarding step
 * covers the dashboard. */
const signedInAccount = {
    email: 'member@example.com',
    firstName: 'Jane',
    id: 'account-1',
    lastName: 'Doe',
    organizationList: [{ id: 'organization-1', name: 'Example Organization' }],
    verifications: { email: { provider: 'otp', status: 'verified', verifiedOn: null } }
};

/** The one account the admin area finds. */
const listedAccount = {
    email: 'listed@example.com',
    firstName: 'Sam',
    id: 'account-9',
    isActive: true,
    lastName: 'Listed',
    organizationList: []
};

/** The one department there is before a spec creates another. */
const listedDepartment = {
    code: 'buildings',
    id: 'department-1',
    isActive: true,
    memberCount: 3,
    name: 'Buildings'
};

async function handle(req: IncomingMessage, res: ServerResponse, requests: RecordedRequest[], state: StubState) {
    const path = (req.url ?? '/').split('?')[0].replace(/\/+$/, '') || '/';

    // the portal runs on another origin, so every API call is cross-origin and carries credentials
    res.setHeader('Access-Control-Allow-Origin', appURL);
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

    /** The tag at this path, if there is one. */
    const tag = state.tags.find((candidate) => `/tag/${String(candidate.id)}` === path);

    if (req.method === 'GET') {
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

    if (path === '/__role') {
        state.role = typeof body.role === 'string' ? body.role : undefined;
        res.writeHead(204);
        res.end();
        return;
    }

    requests.push({ body, method: req.method ?? '', path });

    if (path === '/account') {
        return send(res, 201, { data: { ...signedInAccount, role: state.role } });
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

        state.memberOf = state.memberOf.filter((id) => id !== departmentID);

        if (req.method === 'POST') {
            state.memberOf.push(departmentID);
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

    if (path === '/invitation/accept') {
        return send(res, 201, { data: {} });
    }

    return send(res, 404, { message: `The stub API has no ${path}.`, statusCode: 404 });
}
