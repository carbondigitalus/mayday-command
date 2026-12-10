// Core Modules
import { Server } from 'http';

// NPM Modules
import request, { Response } from 'supertest';

/** A browser stand-in for the API: it keeps the session cookie the API sets and sends it on every later request, the
 * way a signed-in browser does. Each client is its own person; make one per account. */
export default class Client {
    /** The session cookie as `name=value`, or nothing when signed out. */
    private cookie: string | undefined;

    constructor(private readonly server: Server) {}

    /** Whether the client holds a session cookie. */
    get isSignedIn(): boolean {
        return !!this.cookie;
    }

    /** `DELETE path`, with a JSON `body` when the route takes one. */
    delete(path: string, body?: object): Promise<Response> {
        return this.send('delete', path, body);
    }

    /** `GET path`. */
    get(path: string): Promise<Response> {
        return this.send('get', path);
    }

    /** `PATCH path` with a JSON `body`. */
    patch(path: string, body?: object): Promise<Response> {
        return this.send('patch', path, body);
    }

    /** `POST path` with a JSON `body`. */
    post(path: string, body?: object): Promise<Response> {
        return this.send('post', path, body);
    }

    /** `POST path` as a multipart form with text `fields` and any number of `files`, all sent in the form field
     * `field`, the way the portal sends a ticket reply. */
    async submit(
        path: string,
        fields: Record<string, string>,
        field: string,
        files: { content: Buffer; contentType: string; filename: string }[] = []
    ): Promise<Response> {
        const call = request(this.server).post(path);

        if (this.cookie) {
            call.set('Cookie', this.cookie);
        }

        Object.entries(fields).forEach(([name, value]) => call.field(name, value));
        files.forEach(({ content, contentType, filename }) => call.attach(field, content, { contentType, filename }));

        const response = await call;

        this.remember(response);

        return response;
    }

    /** `POST path` as a form with one file, the way a browser uploads. */
    async upload(
        path: string,
        field: string,
        file: Buffer,
        options: { contentType: string; filename: string }
    ): Promise<Response> {
        const call = request(this.server).post(path).attach(field, file, options);

        if (this.cookie) {
            call.set('Cookie', this.cookie);
        }

        const response = await call;

        this.remember(response);

        return response;
    }

    /** Sends the request with the session cookie, then keeps or drops the cookie as the response says. */
    private async send(method: 'delete' | 'get' | 'patch' | 'post', path: string, body?: object): Promise<Response> {
        const call = request(this.server)[method](path);

        if (this.cookie) {
            call.set('Cookie', this.cookie);
        }

        if (body !== undefined) {
            call.send(body);
        }

        const response = await call;

        this.remember(response);

        return response;
    }

    /** Stores the session cookie a response sets, or forgets it when the response clears it. */
    private remember(response: Response): void {
        const header = response.headers['set-cookie'] as string[] | string | undefined;
        const cookies = typeof header === 'string' ? [header] : (header ?? []);
        const session = cookies.find((cookie) => cookie.startsWith(`${process.env.COOKIE_NAME}=`));

        if (session) {
            const pair = session.split(';')[0];

            this.cookie = pair.endsWith('=') ? undefined : pair;
        }
    }
}
