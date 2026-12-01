/**
 * @jest-environment node
 */

// NPM Modules
import { NextRequest } from 'next/server';

// Custom Modules
import { setupAdminProxy, setupRegisterPath } from '../../../../src/utils/helpers/proxy-admin-setup';

/** Stands in for `axios`, which the proxy calls as a function with a config object. */
const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

/** The portal origin requests are made against. */
const origin = 'http://localhost:3000';

/** A page request for `pathname`. */
function requestFor(pathname: string): NextRequest {
    return new NextRequest(`${origin}${pathname}`);
}

/** Has the API answer `setupRequired` once. */
function answerSetupRequired(setupRequired: boolean): void {
    mockAxios.mockResolvedValueOnce({ data: { data: { setupRequired } } });
}

describe('setupAdminProxy', () => {
    beforeEach(() => {
        mockAxios.mockReset();
    });

    it('asks the API whether setup is required', async () => {
        answerSetupRequired(false);

        await setupAdminProxy(requestFor('/'));

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/setup-admin`
        });
    });

    describe('while the install has no admin', () => {
        it.each(['/', '/login', '/register', '/organization/123'])('sends %s to setup', async (pathname) => {
            answerSetupRequired(true);

            const response = await setupAdminProxy(requestFor(pathname));

            expect(response.headers.get('location')).toBe(`${origin}${setupRegisterPath}`);
        });

        it.each(['/setup', setupRegisterPath, '/setup/verify'])('lets %s through', async (pathname) => {
            answerSetupRequired(true);

            const response = await setupAdminProxy(requestFor(pathname));

            expect(response.headers.get('location')).toBeNull();
            expect(response.headers.get('x-middleware-next')).toBe('1');
        });

    });

    describe('once an admin exists', () => {
        it.each(['/', '/login', '/setupguide', '/setup', '/setup/verify'])('lets %s through', async (pathname) => {
            answerSetupRequired(false);

            const response = await setupAdminProxy(requestFor(pathname));

            expect(response.headers.get('location')).toBeNull();
            expect(response.headers.get('x-middleware-next')).toBe('1');
        });

        it('sends the setup register page to login', async () => {
            answerSetupRequired(false);

            const response = await setupAdminProxy(requestFor(setupRegisterPath));

            expect(response.headers.get('location')).toBe(`${origin}/login`);
        });
    });

    it('asks the API on every request, so a reset database shows setup again', async () => {
        answerSetupRequired(false);
        answerSetupRequired(true);

        const beforeReset = await setupAdminProxy(requestFor('/'));
        const afterReset = await setupAdminProxy(requestFor('/'));

        expect(mockAxios).toHaveBeenCalledTimes(2);
        expect(beforeReset.headers.get('x-middleware-next')).toBe('1');
        expect(afterReset.headers.get('location')).toBe(`${origin}${setupRegisterPath}`);
    });

    describe('when the API cannot be reached', () => {
        it.each(['/', setupRegisterPath])('lets %s through', async (pathname) => {
            mockAxios.mockRejectedValueOnce(new Error('connect ECONNREFUSED'));

            const response = await setupAdminProxy(requestFor(pathname));

            expect(response.headers.get('location')).toBeNull();
            expect(response.headers.get('x-middleware-next')).toBe('1');
        });
    });
});
