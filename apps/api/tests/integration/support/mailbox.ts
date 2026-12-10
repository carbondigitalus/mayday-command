// Core Modules
import { AddressInfo, createServer, Socket } from 'net';

/** One email the app sent, as the test mail server received it. */
export interface Email {
    /** The sender's `From` header. */
    from: string;
    /** The message body as HTML, decoded, which is what the template rendered. */
    html: string;
    /** The subject. */
    subject: string;
    /** The body with its tags and styles removed, for reading what a person would read. */
    text: string;
    /** The envelope recipients, lowercase. */
    to: string[];
}

/** What {@link Mailbox.waitFor} looks for. */
export interface EmailFilter {
    /** Matches the subject: a string must equal it, a pattern must match it. Any subject when left out. */
    subject?: RegExp | string;
    /** How long to wait for it to arrive. Defaults to 10 seconds. */
    timeoutMS?: number;
    /** The recipient's address. */
    to: string;
}

/** A mail server the app sends its email to, so tests can read what was really rendered and sent. */
export interface Mailbox {
    /** Stops the server and closes its connections. */
    close: () => Promise<void>;
    /** Everything received so far, oldest first. */
    emails: Email[];
    /** The port the server listens on. */
    port: number;
    /** Resolves with the first matching email that no earlier call has returned, so a test never reads a code that an
     * earlier step already used. Fails after `timeoutMS`, naming what did arrive. */
    waitFor: (filter: EmailFilter) => Promise<Email>;
}

/** Splits a header block into lowercase names and unfolded values. */
function parseHeaders(block: string): Record<string, string> {
    const headers: Record<string, string> = {};

    block
        .replace(/\r\n[ \t]+/g, ' ')
        .split('\r\n')
        .forEach((line) => {
            const colon = line.indexOf(':');

            if (colon > 0) {
                headers[line.slice(0, colon).toLowerCase()] = line.slice(colon + 1).trim();
            }
        });

    return headers;
}

/** Decodes a body sent as quoted-printable or base64; anything else is already text. */
function decodeBody(encoding: string | undefined, body: string): string {
    if (/quoted-printable/i.test(encoding ?? '')) {
        const bytes = body
            .replace(/=\r?\n/g, '')
            .replace(/=([0-9A-F]{2})/gi, (_match, hex: string) => String.fromCharCode(parseInt(hex, 16)));

        return Buffer.from(bytes, 'latin1').toString('utf8');
    }

    if (/base64/i.test(encoding ?? '')) {
        return Buffer.from(body, 'base64').toString('utf8');
    }

    return body;
}

/** Decodes the `=?UTF-8?B?...?=` and `=?UTF-8?Q?...?=` words of a header. */
function decodeWords(value: string): string {
    return value.replace(/=\?utf-8\?([bq])\?([^?]*)\?=/gi, (_match, kind: string, text: string) =>
        kind.toLowerCase() === 'b'
            ? Buffer.from(text, 'base64').toString('utf8')
            : decodeBody('quoted-printable', text.replace(/_/g, ' '))
    );
}

/** The HTML part of a message: its own body, or the first `text/html` part found inside a multipart one. */
function findHTML(message: string): string | undefined {
    const split = message.indexOf('\r\n\r\n');
    const headers = parseHeaders(split === -1 ? message : message.slice(0, split));
    const body = split === -1 ? '' : message.slice(split + 4);
    const contentType = headers['content-type'] ?? 'text/plain';
    const boundary = /boundary="?([^";]+)"?/i.exec(contentType)?.[1];

    if (boundary) {
        return body
            .split(`--${boundary}`)
            .map((part) => findHTML(part.replace(/^\r\n/, '')))
            .find(Boolean);
    }

    return /text\/html/i.test(contentType) ? decodeBody(headers['content-transfer-encoding'], body) : undefined;
}

/** Reads one received message into an {@link Email}. */
function parseEmail(raw: string, recipients: string[]): Email {
    const split = raw.indexOf('\r\n\r\n');
    const headers = parseHeaders(split === -1 ? raw : raw.slice(0, split));
    const html = findHTML(raw) ?? '';

    return {
        from: decodeWords(headers.from ?? ''),
        html,
        subject: decodeWords(headers.subject ?? ''),
        text: html
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim(),
        to: recipients.map((address) => address.toLowerCase())
    };
}

/** The six-digit passcode in an email, such as a verification or sign-in code. */
export function oneTimePasscodeOf(email: Email): string {
    const passcode = /\b(\d{6})\b/.exec(email.text)?.[1];

    if (!passcode) {
        throw new Error(`No six-digit code in the email "${email.subject}": ${email.text}`);
    }

    return passcode;
}

/** Every link in an email, as written in its buttons. */
export function linksOf(email: Email): string[] {
    return [...email.html.matchAll(/href="([^"]+)"/g)].map(([, link]) => link.replace(/&amp;/g, '&'));
}

/** The `token` query parameter of the first link in an email that has one. */
export function tokenOf(email: Email): string {
    const token = linksOf(email)
        .map((link) => new URL(link).searchParams.get('token'))
        .find(Boolean);

    if (!token) {
        throw new Error(`No link with a token in the email "${email.subject}".`);
    }

    return token;
}

/** Speaks just enough SMTP for the app's mailer: it accepts any sign-in, takes every message and keeps it. */
function handleConnection(socket: Socket, keep: (email: Email) => void): void {
    let buffer = '';
    let isReadingMessage = false;
    let recipients: string[] = [];
    let signIn: 'login-password' | 'login-user' | 'plain' | undefined;

    /** Answers one command line. */
    const answer = (line: string) => {
        const command = line.toUpperCase();

        if (signIn === 'login-user') {
            signIn = 'login-password';
            socket.write('334 UGFzc3dvcmQ6\r\n');
        } else if (signIn) {
            signIn = undefined;
            socket.write('235 Authentication successful\r\n');
        } else if (command.startsWith('EHLO')) {
            socket.write('250-localhost\r\n250-AUTH PLAIN LOGIN\r\n250 8BITMIME\r\n');
        } else if (command.startsWith('HELO')) {
            socket.write('250 localhost\r\n');
        } else if (command.startsWith('AUTH PLAIN') && line.split(' ').length > 2) {
            socket.write('235 Authentication successful\r\n');
        } else if (command.startsWith('AUTH PLAIN')) {
            signIn = 'plain';
            socket.write('334 \r\n');
        } else if (command.startsWith('AUTH LOGIN')) {
            signIn = 'login-user';
            socket.write('334 VXNlcm5hbWU6\r\n');
        } else if (command.startsWith('RCPT TO')) {
            recipients.push(/<([^>]*)>/.exec(line)?.[1] ?? '');
            socket.write('250 OK\r\n');
        } else if (command.startsWith('DATA')) {
            isReadingMessage = true;
            socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
        } else if (command.startsWith('RSET')) {
            recipients = [];
            socket.write('250 OK\r\n');
        } else if (command.startsWith('QUIT')) {
            socket.write('221 Bye\r\n');
            socket.end();
        } else if (command.startsWith('MAIL FROM') || command.startsWith('NOOP')) {
            socket.write('250 OK\r\n');
        } else {
            socket.write('502 Command not implemented\r\n');
        }
    };

    /** Works through everything received so far: command lines, and a whole message once its closing dot arrives. */
    const read = () => {
        while (buffer.length > 0) {
            if (isReadingMessage) {
                const end = buffer.indexOf('\r\n.\r\n');

                if (end === -1) {
                    return;
                }

                keep(parseEmail(buffer.slice(0, end).replace(/^\.\./gm, '.'), recipients));
                buffer = buffer.slice(end + 5);
                isReadingMessage = false;
                recipients = [];
                socket.write('250 OK\r\n');
            } else {
                const end = buffer.indexOf('\r\n');

                if (end === -1) {
                    return;
                }

                const line = buffer.slice(0, end);

                buffer = buffer.slice(end + 2);
                answer(line);
            }
        }
    };

    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => {
        buffer += chunk;
        read();
    });
    socket.on('error', () => socket.destroy());
    socket.write('220 localhost ESMTP\r\n');
}

/** Starts a mail server on `listenPort`, or on a free local port when none is given. Point the app's `EMAIL_PORT` at
 * `port` before it starts. */
export async function startMailbox(listenPort = 0): Promise<Mailbox> {
    const emails: Email[] = [];
    const returned = new Set<Email>();
    const sockets = new Set<Socket>();
    const server = createServer((socket) => {
        sockets.add(socket);
        socket.on('close', () => sockets.delete(socket));
        handleConnection(socket, (email) => emails.push(email));
    });

    await new Promise<void>((resolve) => {
        server.listen(listenPort, '127.0.0.1', resolve);
    });

    const address: AddressInfo | string | null = server.address();

    if (!address || typeof address === 'string') {
        throw new Error('The test mail server did not start.');
    }

    return {
        close: () =>
            new Promise<void>((resolve) => {
                sockets.forEach((socket) => socket.destroy());
                server.close(() => resolve());
            }),
        emails,
        port: address.port,
        waitFor: async ({ subject, timeoutMS = 10000, to }) => {
            const deadline = Date.now() + timeoutMS;
            const matches = (email: Email) =>
                !returned.has(email) &&
                email.to.includes(to.toLowerCase()) &&
                (subject === undefined ||
                    (typeof subject === 'string' ? email.subject === subject : subject.test(email.subject)));

            while (Date.now() < deadline) {
                const found = emails.find(matches);

                if (found) {
                    returned.add(found);

                    return found;
                }

                await new Promise((resolve) => setTimeout(resolve, 25));
            }

            throw new Error(
                `No email to ${to} with subject ${String(subject)} arrived. Received: ${
                    emails.map((email) => `"${email.subject}" to ${email.to.join(', ')}`).join('; ') || 'nothing'
                }.`
            );
        }
    };
}
