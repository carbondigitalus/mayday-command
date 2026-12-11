// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { IntegrationApp } from './app';
import Client from './client';
import { oneTimePasscodeOf } from './mailbox';
import Account from 'src/database/account.entity';

/** The password every test account is given. It meets the API's strength rule. */
export const testPassword = 'Correct-Horse-9-Battery';

/** An account made through `POST /account/register`, not yet verified. */
export interface RegisteredAccount {
    /** The account's ID. */
    id: string;
    /** The address it registered with, lowercase. */
    email: string;
    /** The token that names its email verification, from the register response. */
    emailVerificationToken: string;
}

/** The body that registers `email`, with the shared password. */
export function registerBody(email: string) {
    return {
        email,
        firstName: 'Test',
        lastName: 'Person',
        password: testPassword,
        passwordConfirm: testPassword
    };
}

/** The accounts table, for a test that has to read or change what the API doesn't expose, such as a code's expiry. */
export function accountRepository(harness: IntegrationApp): Repository<Account> {
    return harness.app.get<Repository<Account>>(getRepositoryToken(Account));
}

/** Registers `email` through the API, as a visitor would.
 * @throws Error when the API doesn't answer 201. */
export async function registerAccount(harness: IntegrationApp, email: string): Promise<RegisteredAccount> {
    const response = await harness.client().post('/account/register', registerBody(email));

    if (response.status !== 201) {
        throw new Error(`Registering ${email} answered ${response.status}: ${JSON.stringify(response.body)}`);
    }

    return {
        email: email.toLowerCase(),
        emailVerificationToken: response.body.data.emailVerificationToken,
        id: response.body.data.account.id
    };
}

/** Verifies the email of a registered account with the code from its real email, as a person would.
 * @throws Error when the API doesn't answer 201. */
export async function verifyAccount(harness: IntegrationApp, account: RegisteredAccount): Promise<void> {
    const email = await harness.mailbox.waitFor({ subject: /^Verify your email/, to: account.email });
    const response = await harness.client().post('/verification/email/confirm', {
        emailVerificationToken: account.emailVerificationToken,
        oneTimePasscode: oneTimePasscodeOf(email)
    });

    if (response.status !== 201) {
        throw new Error(`Verifying ${account.email} answered ${response.status}: ${JSON.stringify(response.body)}`);
    }
}

/** A six-digit code that is not `code`, for a test that needs a wrong one. */
export function wrongCode(code: string): string {
    return code === '123456' ? '654321' : '123456';
}

/** Makes the account's last 2FA check older than `MFA_REVALIDATION_DAYS`, so its next login is asked for a code. The
 * API has no route for this: time has to pass. */
export async function lapseTwoFactor(harness: IntegrationApp, email: string): Promise<void> {
    const lapsedDays = Number(process.env.MFA_REVALIDATION_DAYS) + 1;

    await accountRepository(harness).update(
        { email },
        { lastMFAValidatedAt: new Date(Date.now() - lapsedDays * 24 * 60 * 60 * 1000) }
    );
}

/** The install's first admin, made through first-run setup and verified, with a client that is signed in as them.
 * @throws Error when setup or verification doesn't answer 201. */
export async function setupAdminAccount(
    harness: IntegrationApp,
    email: string
): Promise<{ account: RegisteredAccount; client: Client }> {
    const client = harness.client();
    const response = await client.post('/account/setup-admin', registerBody(email));

    if (response.status !== 201) {
        throw new Error(`Setting up ${email} answered ${response.status}: ${JSON.stringify(response.body)}`);
    }

    const account = {
        email: email.toLowerCase(),
        emailVerificationToken: response.body.data.emailVerificationToken,
        id: (await client.post('/account')).body.data.id
    };

    await verifyAccount(harness, account);

    return { account, client };
}

/** Gives `accountID` the `role`, as the signed-in `admin` would.
 * @throws Error when the API doesn't answer 200. */
export async function giveRole(admin: Client, accountID: string, role: AccountRole | null): Promise<void> {
    const response = await admin.patch(`/account/admin/${accountID}/role`, { role });

    if (response.status !== 200) {
        throw new Error(
            `Giving ${accountID} the role ${role} answered ${response.status}: ${JSON.stringify(response.body)}`
        );
    }
}

/** A verified account that holds no role yet, with a client signed in as it.
 * @throws Error when registering or verifying doesn't answer 201. */
export async function signedInCustomer(
    harness: IntegrationApp,
    email: string
): Promise<{ account: RegisteredAccount; client: Client }> {
    const account = await registerAccount(harness, email);

    await verifyAccount(harness, account);

    const client = harness.client();

    await client.post('/account/login', { email, password: testPassword });

    return { account, client };
}

/** A verified account that `admin` has given `role`, with a client signed in as it after the role was given.
 * @throws Error when registering, verifying or giving the role fails. */
export async function accountWithRole(
    harness: IntegrationApp,
    admin: Client,
    email: string,
    role: AccountRole
): Promise<{ account: RegisteredAccount; client: Client }> {
    const { account } = await signedInCustomer(harness, email);

    await giveRole(admin, account.id, role);

    const client = harness.client();

    await client.post('/account/login', { email, password: testPassword });

    return { account, client };
}
