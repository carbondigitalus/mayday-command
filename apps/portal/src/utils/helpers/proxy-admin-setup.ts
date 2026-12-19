// NPM Modules
import axios from 'axios';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/** Where first-run setup starts while the install has no platform:admin. */
export const setupRegisterPath = '/setup/register';

/** Whether `pathname` is one of the first-run setup pages under `/setup`. */
function isSetupPath(pathname: string): boolean {
    return pathname === '/setup' || pathname.startsWith('/setup/');
}

/** Sends the request to `pathname` on the same origin. */
function redirectTo(request: NextRequest, pathname: string): NextResponse {
    return NextResponse.redirect(new URL(pathname, request.url));
}

declare global {
    /** Whether this portal process has seen that the install has a platform:admin. It only ever turns on: the API
     * refuses to remove the last platform:admin, so once an admin exists the answer can't change. It's kept on
     * `globalThis` because Next loads the startup hook and the proxy as separate modules. */
    var adminExists: boolean | undefined;
}

/** Asks the API whether the install still needs its first admin. Resolves `undefined` when the API can't be reached. */
async function fetchSetupRequired(): Promise<boolean | undefined> {
    return axios<{ data?: { setupRequired?: boolean } }>({
        method: 'get',
        url: `${process.env.NEXT_PUBLIC_API_URL}/account/setup-admin`
    })
        .then((response) => Boolean(response.data?.data?.setupRequired))
        .catch(() => undefined);
}

/** Asks the API once, as the portal starts, and remembers the answer when the install already has an admin. When the
 * API can't be reached, or setup is still required, nothing is remembered and {@link setupAdminProxy} asks again. */
export async function rememberAdminExists(): Promise<void> {
    if ((await fetchSetupRequired()) === false) {
        globalThis.adminExists = true;
    }
}

/**
 * Keeps first-run setup and the rest of the portal apart. While the install has no platform:admin
 * (`GET /account/setup-admin` answers `setupRequired: true`), every page outside `/setup` goes to
 * {@link setupRegisterPath}. Once an admin exists, {@link setupRegisterPath} goes to `/login`. The other `/setup`
 * pages stay open, since they come after the admin is created (`/setup/verify` straight after).
 *
 * Once the install is known to have an admin, whether from {@link rememberAdminExists} at startup or from an answer
 * here, the API isn't asked again, so page requests cost no API call. Until then the API is asked on every page
 * request, which only happens during first-run setup. A database reset therefore shows setup again only after the
 * portal restarts.
 *
 * If the API can't be reached the request goes through unchanged, so an API outage never locks the whole portal
 * behind a redirect.
 */
export async function setupAdminProxy(request: NextRequest): Promise<NextResponse> {
    const { pathname } = request.nextUrl;

    if (!globalThis.adminExists) {
        const setupRequired = await fetchSetupRequired();

        if (setupRequired === undefined) {
            return NextResponse.next();
        }

        if (setupRequired) {
            return isSetupPath(pathname) ? NextResponse.next() : redirectTo(request, setupRegisterPath);
        }

        globalThis.adminExists = true;
    }

    return pathname === setupRegisterPath ? redirectTo(request, '/login') : NextResponse.next();
}
