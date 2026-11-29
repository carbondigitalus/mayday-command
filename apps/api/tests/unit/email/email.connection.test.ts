// NPM Modules
import { PugAdapter } from '@nestjs-modules/mailer/adapters/pug.adapter';
import { ConfigService } from '@nestjs/config';

// Custom Modules
import { getEmailConnectionOptions } from 'src/email/email.connection';

describe('getEmailConnectionOptions', () => {
    const options = getEmailConnectionOptions(
        new ConfigService({
            EMAIL_FROM: 'Mayday Command',
            EMAIL_FROM_ADDRESS: 'support@example.com',
            EMAIL_HOST: 'smtp.example.com',
            EMAIL_PASSWORD: 'smtp-secret',
            EMAIL_PORT: 587,
            EMAIL_USERNAME: 'mailer'
        })
    );

    it('connects to the configured SMTP server with its credentials', () => {
        expect(options.transport).toEqual({
            auth: { pass: 'smtp-secret', user: 'mailer' },
            host: 'smtp.example.com',
            port: 587,
            secure: false
        });
    });

    it('never turns STARTTLS off, so mail is encrypted whenever the server offers it', () => {
        expect(options.transport).not.toHaveProperty('ignoreTLS');
    });

    it('sends from the configured display name and address', () => {
        expect(options.defaults).toEqual({ from: '"Mayday Command" <support@example.com>' });
    });

    it('renders the Pug templates in views/emails, in strict mode', () => {
        expect(options.template).toEqual({
            adapter: expect.any(PugAdapter),
            dir: `${process.cwd()}/views/emails`,
            options: { strict: true }
        });
    });
});
