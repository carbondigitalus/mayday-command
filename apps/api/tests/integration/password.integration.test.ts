// NPM Modules
import { DataSource } from 'typeorm';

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
import AuditEvent from 'src/database/audit-event.entity';
import AuditEventType from 'src/utils/enums/AuditEventType.enum';

/** The password the tests change to. It meets the API's strength rule. */
const newPassword = 'Another-Horse-7-Battery';

/** The passwords two simultaneous resets try to set, and the one a reused link tries to set. */
const racingPasswords = [`${newPassword}-A`, `${newPassword}-B`];
const reusedPassword = `${newPassword}-C`;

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

    /** The completed-reset events recorded for `accountID`. */
    function resetsFor(accountID: string): Promise<AuditEvent[]> {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .findBy({ affectedAccountId: accountID, type: AuditEventType.AccountPasswordReset });
    }

    /** The signed-in password-change events recorded for `accountID`. */
    function changesFor(accountID: string): Promise<AuditEvent[]> {
        return harness.app
            .get(DataSource)
            .getRepository(AuditEvent)
            .findBy({ affectedAccountId: accountID, type: AuditEventType.AccountPasswordChanged });
    }

    /** `PATCH /account/password-change` as `client`, which sets `newPassword` from `testPassword` unless told
     * otherwise. */
    function change(
        client: Client,
        fields: { currentPassword?: string; password?: string; passwordConfirm?: string } = {}
    ) {
        const password = fields.password ?? newPassword;

        return client.patch('/account/password-change', {
            currentPassword: fields.currentPassword ?? testPassword,
            password,
            passwordConfirm: fields.passwordConfirm ?? password
        });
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

    it('D8. records one event for a completed reset, with the account as actor and nothing secret', async () => {
        const account = await verifiedAccount('recorded@example.com');
        const token = await requestResetToken(account.email);

        expect(await resetsFor(account.id)).toEqual([]);

        const before = Date.now();
        const done = await reset(harness.client(), token);

        expect(done.status).toBe(200);

        const events = await resetsFor(account.id);

        expect(events).toHaveLength(1);
        expect(events[0]).toMatchObject({
            actorId: account.id,
            affectedAccountId: account.id,
            metadata: {},
            organizationId: null,
            type: AuditEventType.AccountPasswordReset
        });
        expect(events[0].createdOn.getTime()).toBeGreaterThan(before - 60_000);

        const stored = JSON.stringify(events);

        expect(stored).not.toContain(token);
        expect(stored).not.toContain(newPassword);
        expect(stored).not.toContain('$argon2');
        expect(stored).not.toContain(account.email);
    });

    it('D9. records a reset once, however many times its link is used afterwards', async () => {
        const account = await verifiedAccount('once@example.com');
        const token = await requestResetToken(account.email);

        expect((await reset(harness.client(), token)).status).toBe(200);
        expect((await reset(harness.client(), token, reusedPassword)).status).toBe(403);
        expect((await reset(harness.client(), token)).status).toBe(403);
        expect(await resetsFor(account.id)).toHaveLength(1);
    });

    it('D10. lets one of two simultaneous resets with the same link win, and records one event', async () => {
        const account = await verifiedAccount('racing@example.com');
        const token = await requestResetToken(account.email);

        const results = await Promise.all([
            reset(harness.client(), token, racingPasswords[0]),
            reset(harness.client(), token, racingPasswords[1])
        ]);

        expect(results.map((result) => result.status).sort()).toEqual([200, 403]);
        expect(await resetsFor(account.id)).toHaveLength(1);
    });

    it('D11. records nothing for a refused reset', async () => {
        const account = await verifiedAccount('refused-reset@example.com');
        const first = await requestResetToken(account.email);
        const second = await requestResetToken(account.email);

        expect((await reset(harness.client(), first)).status).toBe(403);
        expect((await reset(harness.client(), 'not-a-token')).status).toBe(403);

        const mismatch = await harness.client().patch('/account/password-reset', {
            password: newPassword,
            passwordConfirm: `${newPassword}x`,
            token: second
        });

        expect(mismatch.status).toBe(403);

        await accountRepository(harness).update({ email: account.email }, { isActive: false });

        expect((await reset(harness.client(), second)).status).toBe(403);
        expect(await resetsFor(account.id)).toEqual([]);
    });

    it('D12. fails the reset when the record cannot be written, leaving the password and link as they were', async () => {
        const account = await verifiedAccount('rolled-back@example.com');
        const token = await requestResetToken(account.email);
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            const refused = await reset(harness.client(), token);

            expect(refused.status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect(await resetsFor(account.id)).toEqual([]);
        expect((await login(account.email, newPassword)).status).toBe(403);
        expect((await login(account.email, testPassword)).status).toBe(201);

        const retried = await reset(harness.client(), token);

        expect(retried.status).toBe(200);
        expect(await resetsFor(account.id)).toHaveLength(1);
        expect((await login(account.email, newPassword)).status).toBe(201);
    });

    it('D13. records one event for a signed-in password change, with the account as actor and nothing secret', async () => {
        const account = await verifiedAccount('change-recorded@example.com');
        const client = await signedIn(account.email);

        expect(await changesFor(account.id)).toEqual([]);

        const before = Date.now();
        const done = await change(client);

        expect(done.status).toBe(200);

        const events = await changesFor(account.id);

        expect(events).toHaveLength(1);
        expect(events[0]).toMatchObject({
            actorId: account.id,
            affectedAccountId: account.id,
            metadata: {},
            organizationId: null,
            type: AuditEventType.AccountPasswordChanged
        });
        expect(events[0].createdOn.getTime()).toBeGreaterThan(before - 60_000);

        const stored = JSON.stringify(events);

        expect(stored).not.toContain(testPassword);
        expect(stored).not.toContain(newPassword);
        expect(stored).not.toContain('$argon2');
        expect(stored).not.toContain(account.email);
        expect(await resetsFor(account.id)).toEqual([]);
    });

    it('D14. records nothing for a refused change', async () => {
        const account = await verifiedAccount('change-refused@example.com');
        const client = await signedIn(account.email);

        expect((await change(client, { currentPassword: `${testPassword}x` })).status).toBe(403);
        expect((await change(client, { passwordConfirm: `${newPassword}x` })).status).toBe(403);
        expect((await change(client, { password: testPassword })).status).toBe(403);
        expect((await change(harness.client())).status).toBe(401);
        expect(await changesFor(account.id)).toEqual([]);

        for (let attempt = 1; attempt <= AccountService.maxPasswordAttempts; attempt += 1) {
            await change(client, { currentPassword: `${testPassword}x` });
        }

        expect((await change(client)).status).toBe(429);
        expect(await changesFor(account.id)).toEqual([]);
        expect((await login(account.email, testPassword)).status).toBe(201);
    });

    it('D15. keeps a change and a reset apart, each recorded under its own type', async () => {
        const account = await verifiedAccount('change-and-reset@example.com');
        const client = await signedIn(account.email);

        expect((await change(client)).status).toBe(200);
        expect(await changesFor(account.id)).toHaveLength(1);
        expect(await resetsFor(account.id)).toEqual([]);

        const token = await requestResetToken(account.email);

        expect((await reset(harness.client(), token, reusedPassword)).status).toBe(200);
        expect(await changesFor(account.id)).toHaveLength(1);
        expect(await resetsFor(account.id)).toHaveLength(1);
    });

    it('D16. fails the change when the record cannot be written, leaving the password as it was', async () => {
        const account = await verifiedAccount('change-rolled-back@example.com');
        const client = await signedIn(account.email);
        const dataSource = harness.app.get(DataSource);

        /** Makes PostgreSQL refuse every new audit row, with the function the table's own triggers use. */
        await dataSource.query(
            `CREATE TRIGGER "audit_event_refuse_insert" BEFORE INSERT ON "audit_event"
             FOR EACH ROW EXECUTE FUNCTION "audit_event_refuse_change"()`
        );

        try {
            const refused = await change(client);

            expect(refused.status).toBe(500);
        } finally {
            await dataSource.query(`DROP TRIGGER "audit_event_refuse_insert" ON "audit_event"`);
        }

        expect(await changesFor(account.id)).toEqual([]);
        expect((await login(account.email, newPassword)).status).toBe(403);
        expect((await login(account.email, testPassword)).status).toBe(201);

        const retried = await change(client);

        expect(retried.status).toBe(200);
        expect(await changesFor(account.id)).toHaveLength(1);
        expect((await login(account.email, newPassword)).status).toBe(201);
    });
});
