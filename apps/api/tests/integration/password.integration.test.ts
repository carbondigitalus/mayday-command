// Custom Modules
import {
    accountRepository,
    lapseTwoFactor,
    RegisteredAccount,
    registerAccount,
    testPassword,
    verifyAccount
} from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import Client from './support/client';
import { tokenOf } from './support/mailbox';
import AccountService from 'src/account/account.service';

/** The password the tests change to. It meets the API's strength rule. */
const newPassword = 'Another-Horse-7-Battery';

/** The subject of the email that carries a reset link. */
const resetSubject = /^Reset your/;

/** The subject of the email that says a password was changed. */
const changedSubject = /password was changed$/;

describe('password change and reset', () => {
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

    /** An account that has registered and verified its email. */
    async function verifiedAccount(email: string): Promise<RegisteredAccount> {
        const account = await registerAccount(harness, email);

        await verifyAccount(harness, account);

        return account;
    }

    /** A client signed in as `email` with the shared password. */
    async function signedIn(email: string): Promise<Client> {
        const client = harness.client();

        await client.post('/account/login', { email, password: testPassword });

        return client;
    }

    /** Logs in with `password` and answers the response. */
    function login(email: string, password: string) {
        return harness.client().post('/account/login', { email, password });
    }

    /** Asks for a reset link and returns the token from the email it arrives in. */
    async function requestResetToken(email: string): Promise<string> {
        await harness.client().post('/account/password-forgot', { email });

        return tokenOf(await harness.mailbox.waitFor({ subject: resetSubject, to: email }));
    }

    /** `PATCH /account/password-reset`, which sets `newPassword` unless told otherwise. */
    function reset(client: Client, token: string, password = newPassword) {
        return client.patch('/account/password-reset', { password, passwordConfirm: password, token });
    }

    it('D1. changes the password, so the old one stops working and the new one works', async () => {
        const account = await verifiedAccount('changer@example.com');
        const client = await signedIn(account.email);
        const changed = await client.patch('/account/password-change', {
            currentPassword: testPassword,
            password: newPassword,
            passwordConfirm: newPassword
        });

        expect(changed.status).toBe(200);
        expect(changed.body.data).toEqual({ status: 'success' });
        expect(client.isSignedIn).toBe(true);
        expect((await client.post('/account')).status).toBe(201);

        await harness.mailbox.waitFor({ subject: changedSubject, to: account.email });

        expect((await login(account.email, testPassword)).status).toBe(403);
        expect((await login(account.email, newPassword)).status).toBe(201);
    });

    it('D2. refuses a wrong current password, passwords that differ, and a new password that is the old one', async () => {
        const account = await verifiedAccount('refused@example.com');
        const client = await signedIn(account.email);
        const change = (currentPassword: string, password: string, passwordConfirm: string) =>
            client.patch('/account/password-change', { currentPassword, password, passwordConfirm });

        const wrongCurrent = await change(`${testPassword}x`, newPassword, newPassword);

        expect(wrongCurrent.status).toBe(403);
        expect(wrongCurrent.body.message).toBe(
            `Current password is incorrect. ${AccountService.maxPasswordAttempts - 1} attempts remaining.`
        );

        const mismatch = await change(testPassword, newPassword, `${newPassword}x`);

        expect(mismatch.status).toBe(403);
        expect(mismatch.body.message).toBe('Passwords do not match.');

        const unchanged = await change(testPassword, testPassword, testPassword);

        expect(unchanged.status).toBe(403);
        expect(unchanged.body.message).toBe('New password must be different from your current password.');
        expect((await login(account.email, testPassword)).status).toBe(201);
    });

    it('D3. locks password changes after too many wrong current passwords, even with a session', async () => {
        const account = await verifiedAccount('guessed@example.com');
        const client = await signedIn(account.email);
        const change = (currentPassword: string) =>
            client.patch('/account/password-change', {
                currentPassword,
                password: newPassword,
                passwordConfirm: newPassword
            });
        const { maxPasswordAttempts } = AccountService;

        for (let attempt = 1; attempt < maxPasswordAttempts; attempt += 1) {
            const wrong = await change(`${testPassword}x`);

            expect(wrong.status).toBe(403);
            expect(wrong.body.message).toBe(
                `Current password is incorrect. ${maxPasswordAttempts - attempt} attempts remaining.`
            );
        }

        const locking = await change(`${testPassword}x`);

        expect(locking.status).toBe(429);
        expect(locking.body.message).toBe('Too many incorrect passwords. Please try again in 15 minutes.');
        expect(locking.headers['retry-after']).toMatch(/^\d+$/);

        const refused = await change(testPassword);

        expect(refused.status).toBe(429);
        expect((await login(account.email, testPassword)).status).toBe(201);
        expect((await login(account.email, newPassword)).status).toBe(403);
    });

    it('D4. answers a reset request the same for any email, and sends the link only to a real account', async () => {
        const account = await verifiedAccount('real@example.com');
        const unknown = await harness.client().post('/account/password-forgot', { email: 'nobody@example.com' });
        const known = await harness.client().post('/account/password-forgot', { email: 'Real@Example.com' });

        expect(unknown.status).toBe(201);
        expect(known.status).toBe(201);
        expect(known.body).toEqual(unknown.body);

        const message = await harness.mailbox.waitFor({ subject: resetSubject, to: account.email });
        const token = tokenOf(message);

        expect(token.length).toBeGreaterThan(20);
        expect(JSON.stringify(known.body)).not.toContain(token);
        expect(harness.mailbox.emails.filter((email) => email.to.includes('nobody@example.com'))).toEqual([]);
    });

    it('D5. resets the password, signs the person in without a code, and lifts a login lockout', async () => {
        const account = await verifiedAccount('locked-out@example.com');

        await lapseTwoFactor(harness, account.email);

        for (let attempt = 1; attempt <= AccountService.maxPasswordAttempts; attempt += 1) {
            await login(account.email, `${testPassword}x`);
        }

        expect((await login(account.email, testPassword)).status).toBe(429);

        const token = await requestResetToken(account.email);
        const client = harness.client();
        const done = await reset(client, token);

        expect(done.status).toBe(200);
        expect(done.body.data).toEqual({ status: 'success' });
        expect(client.isSignedIn).toBe(true);

        await harness.mailbox.waitFor({ subject: changedSubject, to: account.email });

        const stored = await accountRepository(harness).findOneOrFail({
            select: { loginAttempts: true, loginLockedUntil: true },
            where: { email: account.email }
        });

        expect(stored).toMatchObject({ loginAttempts: 0, loginLockedUntil: null });
        expect((await login(account.email, testPassword)).status).toBe(403);

        const again = await login(account.email, newPassword);

        expect(again.status).toBe(201);
        expect(again.body.data).toEqual({ status: 'success' });
    });

    it('D6. honours only the latest reset link, and only once', async () => {
        const account = await verifiedAccount('twice@example.com');
        const first = await requestResetToken(account.email);
        const second = await requestResetToken(account.email);
        const invalid = 'This reset link is no longer valid. Try forgot password again.';
        const superseded = await reset(harness.client(), first);

        expect(superseded.status).toBe(403);
        expect(superseded.body.message).toBe(invalid);
        expect((await reset(harness.client(), second)).status).toBe(200);

        const reused = await reset(harness.client(), second, 'Third-Horse-5-Battery');

        expect(reused.status).toBe(403);
        expect(reused.body.message).toBe(invalid);
        expect((await login(account.email, newPassword)).status).toBe(201);
    });

    it('D7. refuses to reset the password of a deactivated account', async () => {
        const account = await verifiedAccount('retired@example.com');
        const token = await requestResetToken(account.email);

        await accountRepository(harness).update({ email: account.email }, { isActive: false });

        const refused = await reset(harness.client(), token);

        expect(refused.status).toBe(403);
        expect(refused.body.message).toBe('Account is deactivated.');

        await accountRepository(harness).update({ email: account.email }, { isActive: true });

        expect((await login(account.email, testPassword)).status).toBe(201);
        expect((await login(account.email, newPassword)).status).toBe(403);
    });
});
