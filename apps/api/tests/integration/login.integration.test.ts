// Custom Modules
import { accountRepository, RegisteredAccount, registerAccount, testPassword, verifyAccount } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import AccountService from 'src/account/account.service';

/** The answer to a wrong password or an unknown email, which must be the same so a stranger can't tell which it was. */
const incorrect = 'Email or password incorrect.';

describe('login', () => {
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

    /** An account that has registered and verified its email, so its 2FA check is current. */
    async function verifiedAccount(email: string): Promise<RegisteredAccount> {
        const account = await registerAccount(harness, email);

        await verifyAccount(harness, account);

        return account;
    }

    /** The lockout columns of the account with `email`, which the API never returns. */
    function lockoutOf(email: string) {
        return accountRepository(harness).findOneOrFail({
            select: { loginAttempts: true, loginLockedUntil: true },
            where: { email }
        });
    }

    it('C1. signs in with the right password, whatever the email letter case', async () => {
        const account = await verifiedAccount('login.user@example.com');
        const client = harness.client();
        const login = await client.post('/account/login', {
            email: 'Login.User@Example.com',
            password: testPassword
        });

        expect(login.status).toBe(201);
        expect(login.body.data).toEqual({ status: 'success' });
        expect(client.isSignedIn).toBe(true);

        const session = await client.post('/account');

        expect(session.status).toBe(201);
        expect(session.body.data).toMatchObject({ email: account.email, lastLoginAt: expect.any(String) });
    });

    it('C2. answers an unknown email and a wrong password the same way', async () => {
        const account = await verifiedAccount('known@example.com');
        const wrongPassword = await harness
            .client()
            .post('/account/login', { email: account.email, password: `${testPassword}x` });
        const unknownEmail = await harness
            .client()
            .post('/account/login', { email: 'nobody@example.com', password: testPassword });

        expect(wrongPassword.status).toBe(403);
        expect(wrongPassword.body.message).toBe(incorrect);
        expect(unknownEmail.status).toBe(403);
        expect(unknownEmail.body).toEqual(wrongPassword.body);
    });

    it('C3. refuses a deactivated account, but only tells that to someone with the right password', async () => {
        const account = await verifiedAccount('inactive@example.com');

        await accountRepository(harness).update({ email: account.email }, { isActive: false });

        const client = harness.client();
        const right = await client.post('/account/login', { email: account.email, password: testPassword });
        const wrong = await harness
            .client()
            .post('/account/login', { email: account.email, password: `${testPassword}x` });

        expect(right.status).toBe(403);
        expect(right.body.message).toBe('Account is deactivated.');
        expect(client.isSignedIn).toBe(false);
        expect(wrong.status).toBe(403);
        expect(wrong.body.message).toBe(incorrect);
    });

    it('C4. locks the account after too many wrong passwords, even for the right one, until the lock ends', async () => {
        const account = await verifiedAccount('locked@example.com');
        const attempt = (password: string) =>
            harness.client().post('/account/login', { email: account.email, password });
        const { maxPasswordAttempts } = AccountService;

        for (let count = 1; count < maxPasswordAttempts; count += 1) {
            const wrong = await attempt(`${testPassword}x`);

            expect(wrong.status).toBe(403);
            expect(wrong.body.message).toBe(incorrect);
        }

        const locking = await attempt(`${testPassword}x`);

        expect(locking.status).toBe(429);
        expect(locking.body.message).toBe('Too many incorrect passwords. Please try again in 15 minutes.');
        expect(locking.headers['retry-after']).toMatch(/^\d+$/);
        expect(Number(locking.headers['retry-after'])).toBeLessThanOrEqual(AccountService.lockoutMS / 1000);

        const refused = await harness.client().post('/account/login', { email: account.email, password: testPassword });

        expect(refused.status).toBe(429);
        expect(await lockoutOf(account.email)).toMatchObject({ loginAttempts: 0, loginLockedUntil: expect.any(Date) });

        await accountRepository(harness).update({ email: account.email }, { loginLockedUntil: new Date(0) });

        const client = harness.client();
        const unlocked = await client.post('/account/login', { email: account.email, password: testPassword });

        expect(unlocked.status).toBe(201);
        expect(client.isSignedIn).toBe(true);
        expect(await lockoutOf(account.email)).toMatchObject({ loginAttempts: 0, loginLockedUntil: null });
    });

    it('C5. still locks the account when the wrong guesses all arrive at once', async () => {
        const account = await verifiedAccount('parallel@example.com');
        const guesses = await Promise.all(
            Array.from({ length: AccountService.maxPasswordAttempts * 2 }, () =>
                harness.client().post('/account/login', { email: account.email, password: `${testPassword}x` })
            )
        );

        expect(guesses.every(({ status }) => status === 403 || status === 429)).toBe(true);
        expect(guesses.some(({ status }) => status === 429)).toBe(true);

        const refused = await harness.client().post('/account/login', { email: account.email, password: testPassword });

        expect(refused.status).toBe(429);
    });

    it('C11. clears the session cookie on logout', async () => {
        const account = await verifiedAccount('leaving@example.com');
        const client = harness.client();

        await client.post('/account/login', { email: account.email, password: testPassword });

        expect((await client.post('/account')).status).toBe(201);

        const logout = await client.post('/account/logout');

        expect(logout.status).toBe(201);
        expect(logout.body.data).toEqual({ status: 'success' });
        expect(client.isSignedIn).toBe(false);
        expect((await client.post('/account')).status).toBe(401);
    });

    it('C12. signs in an account that has not verified its email, with no second code', async () => {
        const account = await registerAccount(harness, 'unverified@example.com');
        const client = harness.client();
        const login = await client.post('/account/login', { email: account.email, password: testPassword });

        expect(login.status).toBe(201);
        expect(login.body.data).toEqual({ status: 'success' });
        expect(client.isSignedIn).toBe(true);
    });
});
