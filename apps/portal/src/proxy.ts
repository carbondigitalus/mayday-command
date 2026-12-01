// NPM Modules
import type { NextRequest } from 'next/server';

// Custom Modules
import { setupAdminProxy } from 'utils/helpers/proxy-admin-setup';

/** The portal's Next.js proxy, which runs before every page request. Next only loads it from this file, beside
 * `pages`, so the logic lives in `utils/helpers/proxy-admin-setup`. */
export function proxy(request: NextRequest) {
    return setupAdminProxy(request);
}

/** Runs on pages only: not on Next's build files, or on files in `public` (any path with a file extension). */
export const config = {
    matcher: ['/((?!_next/static|_next/image|.*\\..*).*)']
};
