// Shared Modules
import VerificationProvider from '@mayday-command/utils/enums/VerificationProvider.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

// Custom Modules
import { accountRepository, registerAccount, registerBody, testPassword, wrongCode } from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import { oneTimePasscodeOf, tokenOf } from './support/mailbox';
import OneTimePasscodeService from 'src/otp/one-time-passcode.service';

/** The subject of the email that carries the code. */
const verifySubject = /^Verify your email/;

/** Eight minutes from now: a code issued two minutes ago, which is past the one-minute resend wait. */
const issuedTwoMinutesAgo = () => new Date(Date.now() + OneTimePasscodeService.lifetimeMS - 2 * 60 * 1000);

describe('registration and email verification', () => {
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

    it('B1. registers an unverified account and emails a code', async () => {
        const email = 'visitor@example.com';
        const response = await harness.client().post('/account/register', registerBody(email));

        expect(response.status).toBe(201);
        expect(response.body.data.emailVerificationToken).toEqual(expect.any(String));
        expect(response.body.data.account).toMatchObject({ email, firstName: 'Test', lastName: 'Person' });

        const message = await harness.mailbox.waitFor({ subject: verifySubject, to: email });
        const code = oneTimePasscodeOf(message);

        expect(code).toMatch(/^\d{6}$/);
        expect(tokenOf(message)).toBe(response.body.data.emailVerificationToken);
        expect(JSON.stringify(response.body)).not.toContain(code);

        const client = harness.client();

        await client.post('/account/login', { email, password: testPassword });

        const session = await client.post('/account');

        expect(session.body.data.verifications).toBeFalsy();
    });

    it('B2. refuses a second account with the same email, whatever its letter case', async () => {
        await registerAccount(harness, 'taken@example.com');

        const duplicate = await harness.client().post('/account/register', registerBody('Taken@Example.com'));

        expect(duplicate.status).toBe(403);
        expect(duplicate.body.message).toMatch(/^User already exists/);
        expect(await accountRepository(harness).countBy({ email: 'taken@example.com' })).toBe(1);
    });

    it('B3. verifies the email with the right code, welcomes the person and signs them in without a second code', async () => {
        const account = await registerAccount(harness, 'verified@example.com');
        const message = await harness.mailbox.waitFor({ subject: verifySubject, to: account.email });
        const confirmed = await harness.client().post('/verification/email/confirm', {
            emailVerificationToken: account.emailVerificationToken,
            oneTimePasscode: oneTimePasscodeOf(message)
        });

        expect(confirmed.status).toBe(201);
        expect(confirmed.body.data).toEqual({ message: 'Your email address has been verified.' });

        const welcome = await harness.mailbox.waitFor({ subject: /^Welcome to/, to: account.email });

        expect(welcome.text).toContain('Test');

        const client = harness.client();
        const login = await client.post('/account/login', { email: account.email, password: testPassword });

        expect(login.status).toBe(201);
        expect(login.body.data).toEqual({ status: 'success' });
        expect(client.isSignedIn).toBe(true);

        const session = await client.post('/account');

        expect(session.body.data.verifications.email).toMatchObject({
            provider: VerificationProvider.OTP,
            status: VerificationStatus.Verified
        });
    });

    it('B4. counts wrong codes, clears the code on the last one, and accepts a new code after a resend', async () => {
        const account = await registerAccount(harness, 'guesser@example.com');
        const message = await harness.mailbox.waitFor({ subject: verifySubject, to: account.email });
        const code = oneTimePasscodeOf(message);
        const confirm = (oneTimePasscode: string) =>
            harness.client().post('/verification/email/confirm', {
                emailVerificationToken: account.emailVerificationToken,
                oneTimePasscode
            });
        const remaining = OneTimePasscodeService.maxAttempts;

        for (let attempt = 1; attempt < remaining; attempt += 1) {
            const wrong = await confirm(wrongCode(code));

            expect(wrong.status).toBe(400);
            expect(wrong.body.message).toBe(`Incorrect code. ${remaining - attempt} attempts remaining.`);
        }

        const last = await confirm(wrongCode(code));

        expect(last.status).toBe(400);
        expect(last.body.message).toBe('Too many incorrect attempts. Please request a new code.');

        const lateButRight = await confirm(code);

        expect(lateButRight.status).toBe(400);
        expect(lateButRight.body.message).toBe('This code has expired. Please request a new one.');

        const resent = await harness.client().post('/verification/email/resend', {
            emailVerificationToken: account.emailVerificationToken
        });

        expect(resent.status).toBe(201);

        const fresh = await harness.mailbox.waitFor({ subject: verifySubject, to: account.email });

        expect((await confirm(oneTimePasscodeOf(fresh))).status).toBe(201);
    });

    it('B5. refuses a code that has expired', async () => {
        const account = await registerAccount(harness, 'late@example.com');
        const message = await harness.mailbox.waitFor({ subject: verifySubject, to: account.email });

        await accountRepository(harness).update({ email: account.email }, { oneTimePasscodeExpiration: new Date(0) });

        const response = await harness.client().post('/verification/email/confirm', {
            emailVerificationToken: account.emailVerificationToken,
            oneTimePasscode: oneTimePasscodeOf(message)
        });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('This code has expired. Please request a new one.');
    });

    it('B6. makes a resend wait a minute, then replaces the old code with a new one', async () => {
        const account = await registerAccount(harness, 'patient@example.com');
        const first = oneTimePasscodeOf(await harness.mailbox.waitFor({ subject: verifySubject, to: account.email }));
        const resend = () =>
            harness.client().post('/verification/email/resend', {
                emailVerificationToken: account.emailVerificationToken
            });
        const tooSoon = await resend();

        expect(tooSoon.status).toBe(429);
        expect(tooSoon.body.message).toMatch(/^Please wait \d+ seconds before requesting another code\.$/);
        expect(tooSoon.headers['retry-after']).toMatch(/^\d+$/);

        await accountRepository(harness).update(
            { email: account.email },
            { oneTimePasscodeExpiration: issuedTwoMinutesAgo() }
        );

        const resent = await resend();

        expect(resent.status).toBe(201);
        expect(resent.body.data).toEqual({
            emailVerificationToken: expect.any(String),
            resendAvailableAt: expect.any(String)
        });

        const second = oneTimePasscodeOf(await harness.mailbox.waitFor({ subject: verifySubject, to: account.email }));
        const confirm = (oneTimePasscode: string) =>
            harness.client().post('/verification/email/confirm', {
                emailVerificationToken: resent.body.data.emailVerificationToken,
                oneTimePasscode
            });

        expect((await confirm(first)).status).toBe(400);
        expect((await confirm(second)).status).toBe(201);
    });

    it('B7. gives a fresh code to a token that has lapsed, while refusing to confirm with it', async () => {
        const lifetime = process.env.JWT_TOKEN_EMAIL_VERIFY_EXPIRES_IN;

        process.env.JWT_TOKEN_EMAIL_VERIFY_EXPIRES_IN = '1s';

        const account = await registerAccount(harness, 'lapsed@example.com').finally(() => {
            process.env.JWT_TOKEN_EMAIL_VERIFY_EXPIRES_IN = lifetime;
        });
        const message = await harness.mailbox.waitFor({ subject: verifySubject, to: account.email });

        await new Promise((resolve) => setTimeout(resolve, 2100));

        const refused = await harness.client().post('/verification/email/confirm', {
            emailVerificationToken: account.emailVerificationToken,
            oneTimePasscode: oneTimePasscodeOf(message)
        });

        expect(refused.status).toBe(403);
        expect(refused.body.message).toBe('Your email verification session has expired. Please request a new one.');

        await accountRepository(harness).update(
            { email: account.email },
            { oneTimePasscodeExpiration: issuedTwoMinutesAgo() }
        );

        const resent = await harness.client().post('/verification/email/resend', {
            emailVerificationToken: account.emailVerificationToken
        });

        expect(resent.status).toBe(201);

        const fresh = await harness.mailbox.waitFor({ subject: verifySubject, to: account.email });
        const confirmed = await harness.client().post('/verification/email/confirm', {
            emailVerificationToken: resent.body.data.emailVerificationToken,
            oneTimePasscode: oneTimePasscodeOf(fresh)
        });

        expect(confirmed.status).toBe(201);
    });

    it('B8. refuses to confirm or resend for a deactivated account', async () => {
        const account = await registerAccount(harness, 'inactive@example.com');
        const message = await harness.mailbox.waitFor({ subject: verifySubject, to: account.email });

        await accountRepository(harness).update({ email: account.email }, { isActive: false });

        const confirm = await harness.client().post('/verification/email/confirm', {
            emailVerificationToken: account.emailVerificationToken,
            oneTimePasscode: oneTimePasscodeOf(message)
        });
        const resend = await harness.client().post('/verification/email/resend', {
            emailVerificationToken: account.emailVerificationToken
        });

        expect(confirm.status).toBe(403);
        expect(confirm.body.message).toBe('Account is deactivated.');
        expect(resend.status).toBe(403);
        expect(resend.body.message).toBe('Account is deactivated.');
    });
});
