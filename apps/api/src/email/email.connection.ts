// NPM Modules
import { MailerOptions } from '@nestjs-modules/mailer';
import { PugAdapter } from '@nestjs-modules/mailer/adapters/pug.adapter';
import { ConfigService } from '@nestjs/config';

/** The install's one connection for transactional email: password resets, codes, invitations and verification. It's
 * read from the `EMAIL_*` settings when `EmailModule` starts. Support mailboxes have their own connections and don't
 * use this one.
 *
 * STARTTLS is used whenever the mail server offers it, so messages carrying codes and reset links are encrypted on
 * the way to the server. A local dev server without TLS still works, unencrypted. Templates are the Pug files in
 * `views/emails`, rendered in strict mode. */
export const getEmailConnectionOptions = (configService: ConfigService): MailerOptions => ({
    defaults: {
        from: `"${configService.get<string>('EMAIL_FROM')}" <${configService.get<string>('EMAIL_FROM_ADDRESS')}>`
    },
    template: {
        adapter: new PugAdapter(),
        dir: `${process.cwd()}/views/emails`,
        options: { strict: true }
    },
    transport: {
        auth: {
            pass: configService.get<string>('EMAIL_PASSWORD'),
            user: configService.get<string>('EMAIL_USERNAME')
        },
        host: configService.get<string>('EMAIL_HOST'),
        port: configService.get<number>('EMAIL_PORT'),
        secure: false
    }
});
