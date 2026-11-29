// NPM Modules
import { Injectable } from '@nestjs/common';

// Shared Modules
import MFAMethod from '@mayday-command/utils/enums/MFAMethod.enum';
import VerificationType from '@mayday-command/utils/enums/VerificationType.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import MFAChallenge from 'src/database/mfa-challenge.entity';
import EmailService from 'src/email/email.service';
import OneTimePasscodeService from 'src/otp/one-time-passcode.service';
import EmailJob from 'src/utils/enums/EmailJob.enum';
import MFAMethodHandler from 'src/utils/interfaces/MFAMethodHandler.interface';

/** Second factor by emailed six-digit code. */
@Injectable()
export default class EmailMFAMethod implements MFAMethodHandler {
    /** This handler's method: email. */
    readonly method = MFAMethod.Email;
    /** The account's email must be verified before it can be challenged by email. */
    readonly verificationType = VerificationType.Email;

    /** The email service the code is sent through, and the one-time passcode service. */
    constructor(
        private emailService: EmailService,
        private oneTimePasscode: OneTimePasscodeService
    ) {}

    /** The account's email, masked for display: its first letter, then `***@` and the domain. */
    getDestination(account: Account): string {
        const [name, domain] = account.email.split('@');

        return `${name.charAt(0)}***@${domain}`;
    }

    /** Generates a code, queues the email carrying it, and returns only its hash for the challenge to store. */
    async issue(account: Account) {
        const code = this.oneTimePasscode.generate();

        await this.emailService.queue(EmailJob.MFACode, {
            expiresAt: this.oneTimePasscode.getExpiresAt(new Date()).toISOString(),
            firstName: account.firstName,
            oneTimePasscode: code,
            recipient: EmailService.recipient(account)
        });

        return { codeHash: await this.oneTimePasscode.hash(code) };
    }

    /** Whether `input` matches the code hash stored on the challenge. */
    async verify(challenge: MFAChallenge, input: string) {
        if (!challenge.codeHash) {
            return false;
        }

        return this.oneTimePasscode.matches(challenge.codeHash, input);
    }
}
