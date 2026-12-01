/**
 * @jest-environment node
 */

// NPM Modules
import { NextRequest, NextResponse } from 'next/server';

// Custom Modules
import { config, proxy } from '../../src/proxy';

/** Stands in for the setup redirect logic, which has its own tests. */
const mockSetupAdminProxy = jest.fn();

jest.mock('../../src/utils/helpers/proxy-admin-setup', () => ({
    setupAdminProxy: (...args: unknown[]) => mockSetupAdminProxy(...args)
}));

/** Builds a matcher from `config.matcher` the way Next reads it: the whole path must match. */
function matches(pathname: string): boolean {
    return config.matcher.some((pattern) => new RegExp(`^${pattern}$`).test(pathname));
}

describe('proxy', () => {
    it('hands the request to the setup redirect and returns its response', async () => {
        const request = new NextRequest('http://localhost:3000/');
        const response = NextResponse.next();
        mockSetupAdminProxy.mockResolvedValueOnce(response);

        await expect(proxy(request)).resolves.toBe(response);
        expect(mockSetupAdminProxy).toHaveBeenCalledWith(request);
    });

    it.each(['/', '/login', '/setup/register', '/organization/123'])('runs on the page %s', (pathname) => {
        expect(matches(pathname)).toBe(true);
    });

    it.each(['/_next/static/chunks/main.js', '/_next/image', '/img/logo/logo-horizontal-white.png', '/robots.txt'])(
        'skips the file %s',
        (pathname) => {
            expect(matches(pathname)).toBe(false);
        }
    );
});
