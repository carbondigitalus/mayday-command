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

/**
 * Keeps first-run setup and the rest of the portal apart. While the install has no platform:admin
 * (`GET /account/setup-admin` answers `setupRequired: true`), every page outside `/setup` goes to
 * {@link setupRegisterPath}. Once an admin exists, {@link setupRegisterPath} goes to `/login`. The other `/setup`
 * pages stay open, since they come after the admin is created (`/setup/verify` straight after).
 *
 * The API is asked on every page request rather than the answer being remembered, so a reset database shows setup
 * again without restarting the portal.
 *
 * If the API can't be reached the request goes through unchanged, so an API outage never locks the whole portal
 * behind a redirect.
 */
export async function setupAdminProxy(request: NextRequest): Promise<NextResponse> {
    const onSetupPath = isSetupPath(request.nextUrl.pathname);

    return axios<{ data?: { setupRequired?: boolean } }>({
        method: 'get',
        url: `${process.env.NEXT_PUBLIC_API_URL}/account/setup-admin`
    })
        .then((response) => {
            if (response.data?.data?.setupRequired) {
                return onSetupPath ? NextResponse.next() : redirectTo(request, setupRegisterPath);
            }

            return request.nextUrl.pathname === setupRegisterPath
                ? redirectTo(request, '/login')
                : NextResponse.next();
        })
        .catch(() => NextResponse.next());
}
