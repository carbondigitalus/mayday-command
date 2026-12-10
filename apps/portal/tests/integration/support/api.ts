// Custom Modules
import { apiURL } from './constants';
import { Mailbox, oneTimePasscodeOf } from '../../../../api/tests/integration/support/mailbox';

/** The password the accounts made here are given. It meets the API's strength rule. */
export const testPassword = 'Right-Password-1!';

/** Posts `body` to the API as JSON, with the session `cookie` when the route needs one.
 * @returns The answer's `data`, and the session cookie as `name=value` when the answer sets one.
 * @throws Error when the API doesn't answer 201. */
async function post<T>(path: string, body: object, cookie?: string): Promise<{ cookie?: string; data: T }> {
    const response = await fetch(`${apiURL}${path}`, {
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
        method: 'POST'
    });
    const answer = await response.json();

    if (response.status !== 201) {
        throw new Error(`POST ${path} answered ${response.status}: ${JSON.stringify(answer)}`);
    }

    const session = response.headers.getSetCookie().find((header) => header.startsWith(`${process.env.COOKIE_NAME}=`));

    return { cookie: session?.split(';')[0], data: answer.data as T };
}

/** The names and password an account is made with. */
const accountBody = (email: string) => ({
    email,
    firstName: 'Test',
    lastName: 'Person',
    password: testPassword,
    passwordConfirm: testPassword
});

/** Verifies the new account's email with the code from the real email. */
async function verify(mailbox: Mailbox, email: string, emailVerificationToken: string): Promise<void> {
    const verification = await mailbox.waitFor({ subject: /^Verify your email/, timeoutMS: 30000, to: email });

    await post('/verification/email/confirm', {
        emailVerificationToken,
        oneTimePasscode: oneTimePasscodeOf(verification)
    });
}

/** Registers a verified account with no role yet, straight through the API. */
export async function createCustomer(mailbox: Mailbox, email: string): Promise<void> {
    const { data } = await post<{ emailVerificationToken: string }>('/account/register', accountBody(email));

    await verify(mailbox, email, data.emailVerificationToken);
}

/** Creates an organization as the signed-in `cookie`, who becomes its admin.
 * @returns The organization's ID. */
export async function createOrganization(cookie: string, name: string): Promise<string> {
    return (await post<{ id: string }>('/organization', { name }, cookie)).data.id;
}

/** Opens a ticket for the organization as the signed-in `cookie`.
 * @returns The ticket's ID. */
export async function createTicket(cookie: string, organizationID: string, subject: string): Promise<string> {
    const ticket = { body: 'Something is wrong.', organizationID, subject };

    return (await post<{ id: string }>('/ticket', ticket, cookie)).data.id;
}

/** Makes the install's first admin straight through the API and verifies its email, for a spec that needs an
 * installed portal and isn't about setting one up. */
export async function seedAdmin(mailbox: Mailbox, email: string): Promise<void> {
    const { data } = await post<{ emailVerificationToken: string }>('/account/setup-admin', accountBody(email));

    await verify(mailbox, email, data.emailVerificationToken);
}

/** Signs in to the API.
 * @returns The session cookie, for the other helpers here. */
export async function signInToAPI(email: string): Promise<string> {
    const { cookie } = await post('/account/login', { email, password: testPassword });

    if (!cookie) {
        throw new Error(`Signing in as ${email} set no session cookie.`);
    }

    return cookie;
}
