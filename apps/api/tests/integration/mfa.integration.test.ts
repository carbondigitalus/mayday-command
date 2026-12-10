// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Custom Modules
import {
    lapseTwoFactor,
    RegisteredAccount,
    registerAccount,
    testPassword,
    verifyAccount,
    wrongCode
} from './support/accounts';
import createIntegrationApp, { IntegrationApp } from './support/app';
import { oneTimePasscodeOf } from './support/mailbox';
import MFAChallenge from 'src/database/mfa-challenge.entity';
import OneTimePasscodeService from 'src/otp/one-time-passcode.service';

/** The subject of the email that carries a sign-in code. */
const signInSubject = /sign-in code$/;

describe('two-factor sign-in', () => {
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

    /** The sign-in challenges, for a test that has to look at or age them. */
    function challenges(): Repository<MFAChallenge> {
        return harness.app.get<Repository<MFAChallenge>>(getRepositoryToken(MFAChallenge));
    }

    /** Makes every challenge two minutes old, which is past the one-minute wait before another may be requested. */
    async function ageChallenges(): Promise<void> {
        await challenges()
            .createQueryBuilder()
            .update()
            .set({ createdOn: new Date(Date.now() - 2 * 60 * 1000) })
            .execute();
    }

    /** Logs in with the right password. */
    function login(email: string) {
        const client = harness.client();

        return client.post('/account/login', { email, password: testPassword }).then((response) => ({
            client,
            response
        }));
    }

    /** A verified account whose 2FA check has lapsed, so its next login is asked for a code. */
    async function lapsedAccount(email: string): Promise<RegisteredAccount> {
        const account = await registerAccount(harness, email);

        await verifyAccount(harness, account);
        await lapseTwoFactor(harness, email);

        return account;
    }

    /** `POST /mfa/verify`. */
    function verify(mfaToken: string, oneTimePasscode: string) {
        return harness.client().post('/mfa/verify', { mfaToken, oneTimePasscode });
    }

    it('C6. asks for a code instead of signing in when the last 2FA check has lapsed', async () => {
        const account = await lapsedAccount('challenged@example.com');
        const { client, response } = await login(account.email);

        expect(response.status).toBe(201);
        expect(response.body.data).toEqual({
            destination: 'c***@example.com',
            method: 'email',
            mfaRequired: true,
            mfaToken: expect.any(String),
            resendAvailableAt: expect.any(String)
        });
        expect(client.isSignedIn).toBe(false);
        expect((await client.post('/account')).status).toBe(401);

        const message = await harness.mailbox.waitFor({ subject: signInSubject, to: account.email });

        expect(oneTimePasscodeOf(message)).toMatch(/^\d{6}$/);
    });

    it('C7. signs in with the right code, and does not ask again within the window', async () => {
        const account = await lapsedAccount('passing@example.com');
        const { response } = await login(account.email);
        const message = await harness.mailbox.waitFor({ subject: signInSubject, to: account.email });
        const client = harness.client();
        const verified = await client.post('/mfa/verify', {
            mfaToken: response.body.data.mfaToken,
            oneTimePasscode: oneTimePasscodeOf(message)
        });

        expect(verified.status).toBe(201);
        expect(verified.body.data).toEqual({ status: 'success' });
        expect(client.isSignedIn).toBe(true);
        expect((await client.post('/account')).body.data).toMatchObject({ email: account.email });

        const again = await login(account.email);

        expect(again.response.body.data).toEqual({ status: 'success' });
        expect(again.client.isSignedIn).toBe(true);
        expect(await challenges().count()).toBe(0);
    });

    it('C8. counts wrong codes, ends the challenge on the last one, and signs in after a new login', async () => {
        const account = await lapsedAccount('guessing@example.com');
        const { response } = await login(account.email);
        const code = oneTimePasscodeOf(await harness.mailbox.waitFor({ subject: signInSubject, to: account.email }));
        const { maxAttempts } = OneTimePasscodeService;

        for (let attempt = 1; attempt < maxAttempts; attempt += 1) {
            const wrong = await verify(response.body.data.mfaToken, wrongCode(code));

            expect(wrong.status).toBe(400);
            expect(wrong.body.message).toBe(`Incorrect code. ${maxAttempts - attempt} attempts remaining.`);
        }

        const last = await verify(response.body.data.mfaToken, wrongCode(code));

        expect(last.status).toBe(400);
        expect(last.body.message).toBe('Too many incorrect attempts. Please request a new code.');

        const lateButRight = await verify(response.body.data.mfaToken, code);

        expect(lateButRight.status).toBe(400);
        expect(lateButRight.body.message).toBe('This code has expired. Please request a new one.');

        const next = await login(account.email);

        expect(next.response.body.data.mfaRequired).toBe(true);

        const fresh = oneTimePasscodeOf(await harness.mailbox.waitFor({ subject: signInSubject, to: account.email }));

        expect((await verify(next.response.body.data.mfaToken, fresh)).status).toBe(201);
    });

    it('C9. reuses a live challenge when the person logs in again, without a second email or a fresh count', async () => {
        const account = await lapsedAccount('twice@example.com');
        const first = await login(account.email);
        const code = oneTimePasscodeOf(await harness.mailbox.waitFor({ subject: signInSubject, to: account.email }));
        const maxAttempts = OneTimePasscodeService.maxAttempts;
        const wrongOnce = await verify(first.response.body.data.mfaToken, wrongCode(code));

        expect(wrongOnce.body.message).toBe(`Incorrect code. ${maxAttempts - 1} attempts remaining.`);

        const second = await login(account.email);

        expect(second.response.body.data.mfaRequired).toBe(true);
        expect(second.response.body.data.resendAvailableAt).toBe(first.response.body.data.resendAvailableAt);

        const wrongTwice = await verify(second.response.body.data.mfaToken, wrongCode(code));

        expect(wrongTwice.body.message).toBe(`Incorrect code. ${maxAttempts - 2} attempts remaining.`);

        await harness.client().post('/account/password-forgot', { email: account.email });
        await harness.mailbox.waitFor({ subject: /^Reset your/, to: account.email });

        const signInEmails = harness.mailbox.emails.filter(
            (email) => email.to.includes(account.email) && signInSubject.test(email.subject)
        );

        expect(signInEmails).toHaveLength(1);
        expect(await challenges().count()).toBe(1);
        expect((await verify(second.response.body.data.mfaToken, code)).status).toBe(201);
    });

    it('C10a. makes a resend wait a minute, then replaces the old code with a new one', async () => {
        const account = await lapsedAccount('resending@example.com');
        const first = await login(account.email);
        const firstCode = oneTimePasscodeOf(
            await harness.mailbox.waitFor({ subject: signInSubject, to: account.email })
        );
        const resend = (mfaToken: string) => harness.client().post('/mfa/resend', { mfaToken });
        const tooSoon = await resend(first.response.body.data.mfaToken);

        expect(tooSoon.status).toBe(429);
        expect(tooSoon.body.message).toMatch(/^Please wait \d+ seconds before requesting another code\.$/);
        expect(tooSoon.headers['retry-after']).toMatch(/^\d+$/);

        await ageChallenges();

        const resent = await resend(first.response.body.data.mfaToken);

        expect(resent.status).toBe(201);
        expect(resent.body.data).toMatchObject({ destination: 'r***@example.com', mfaRequired: true });

        const secondCode = oneTimePasscodeOf(
            await harness.mailbox.waitFor({ subject: signInSubject, to: account.email })
        );
        const old = await verify(first.response.body.data.mfaToken, firstCode);

        expect(old.status).toBe(400);
        expect(old.body.message).toBe('This code has expired. Please request a new one.');
        expect((await verify(resent.body.data.mfaToken, secondCode)).status).toBe(201);
    });

    it('C10b. stops sending new codes after the hourly limit', async () => {
        const account = await lapsedAccount('capped@example.com');
        let { mfaToken } = (await login(account.email)).response.body.data;

        for (let sent = 1; sent < 5; sent += 1) {
            await ageChallenges();

            const resent = await harness.client().post('/mfa/resend', { mfaToken });

            expect(resent.status).toBe(201);
            mfaToken = resent.body.data.mfaToken;
        }

        await ageChallenges();

        const capped = await harness.client().post('/mfa/resend', { mfaToken });

        expect(capped.status).toBe(429);
        expect(capped.body.message).toBe('Too many login codes requested. Please try again later.');
        expect(await challenges().count()).toBe(5);
    });
});
