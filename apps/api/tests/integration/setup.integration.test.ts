// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import createIntegrationApp, { IntegrationApp } from './support/app';
import { oneTimePasscodeOf } from './support/mailbox';
import Account from 'src/database/account.entity';

/** The first admin the setup tests create. */
const admin = {
    email: 'first.admin@example.com',
    firstName: 'First',
    lastName: 'Admin',
    password: 'Correct-Horse-9-Battery',
    passwordConfirm: 'Correct-Horse-9-Battery'
};

describe('first-run admin setup', () => {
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

    it('A1. says setup is needed on a fresh install', async () => {
        const response = await harness.client().get('/account/setup-admin');

        expect(response.status).toBe(200);
        expect(response.body).toEqual({ data: { setupRequired: true } });
    });

    it('A2. creates the first admin, signs them in and emails a verification code', async () => {
        const client = harness.client();
        const created = await client.post('/account/setup-admin', admin);

        expect(created.status).toBe(201);
        expect(created.body.data).toEqual({ emailVerificationToken: expect.any(String), status: 'success' });
        expect(client.isSignedIn).toBe(true);

        const session = await client.post('/account');

        expect(session.status).toBe(201);
        expect(session.body.data).toMatchObject({ email: admin.email, role: AccountRole.PlatformAdmin });

        const status = await harness.client().get('/account/setup-admin');

        expect(status.body).toEqual({ data: { setupRequired: false } });

        const email = await harness.mailbox.waitFor({ subject: /^Verify your email/, to: admin.email });

        expect(oneTimePasscodeOf(email)).toMatch(/^\d{6}$/);
    });

    it('A3. closes setup once the first admin exists', async () => {
        const second = { ...admin, email: 'second.admin@example.com' };
        const secondClient = harness.client();

        expect((await harness.client().post('/account/setup-admin', admin)).status).toBe(201);

        const refused = await secondClient.post('/account/setup-admin', second);

        expect(refused.status).toBe(409);
        expect(refused.body.message).toBe('This install already has an admin.');
        expect(secondClient.isSignedIn).toBe(false);

        const login = await harness.client().post('/account/login', {
            email: second.email,
            password: second.password
        });

        expect(login.status).toBe(403);
    });

    it('A4. makes exactly one admin when several setups arrive at once', async () => {
        const attempts = Array.from({ length: 5 }, (_, index) => ({ ...admin, email: `racer.${index}@example.com` }));
        const clients = attempts.map(() => harness.client());
        const responses = await Promise.all(
            attempts.map((attempt, index) => clients[index].post('/account/setup-admin', attempt))
        );

        expect(responses.map(({ status }) => status).sort()).toEqual([201, 409, 409, 409, 409]);

        const winner = responses.findIndex(({ status }) => status === 201);

        expect(clients.filter((client) => client.isSignedIn)).toEqual([clients[winner]]);

        const email = await harness.mailbox.waitFor({ subject: /^Verify your email/, to: attempts[winner].email });
        const confirmed = await clients[winner].post('/verification/email/confirm', {
            emailVerificationToken: responses[winner].body.data.emailVerificationToken,
            oneTimePasscode: oneTimePasscodeOf(email)
        });

        expect(confirmed.status).toBe(201);

        const accounts = await clients[winner].get('/account');

        expect(accounts.status).toBe(200);
        expect(accounts.body.data).toEqual([{ id: expect.any(String) }]);
    });

    it('A5. refuses mismatched passwords and leaves setup open', async () => {
        const client = harness.client();
        const refused = await client.post('/account/setup-admin', {
            ...admin,
            passwordConfirm: 'Different-Horse-9-Battery'
        });

        expect(refused.status).toBe(403);
        expect(refused.body.message).toBe('Passwords do not match.');
        expect(client.isSignedIn).toBe(false);

        const status = await harness.client().get('/account/setup-admin');

        expect(status.body).toEqual({ data: { setupRequired: true } });

        const login = await harness.client().post('/account/login', { email: admin.email, password: admin.password });

        expect(login.status).toBe(403);
    });

    it('A6. stores only a hash of the password and never returns it', async () => {
        const client = harness.client();
        const created = await client.post('/account/setup-admin', admin);
        const session = await client.post('/account');

        [created, session].forEach(({ body }) => {
            expect(JSON.stringify(body)).not.toContain(admin.password);
            expect(body.data).not.toHaveProperty('password');
        });

        const stored = await harness.app.get<Repository<Account>>(getRepositoryToken(Account)).findOne({
            select: { password: true },
            where: { email: admin.email }
        });

        expect(stored.password).toMatch(/^\$argon2/);
        expect(stored.password).not.toContain(admin.password);

        const signedIn = harness.client();
        const login = await signedIn.post('/account/login', { email: admin.email, password: admin.password });

        expect(login.status).toBe(201);
        expect(signedIn.isSignedIn).toBe(true);

        const wrong = await harness
            .client()
            .post('/account/login', { email: admin.email, password: `${admin.password}x` });

        expect(wrong.status).toBe(403);
    });
});
