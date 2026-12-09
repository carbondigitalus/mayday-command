// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import createIntegrationApp, { IntegrationApp } from './support/app';
import { oneTimePasscodeOf } from './support/mailbox';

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
});
