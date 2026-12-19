/**
 * @jest-environment node
 */

// NPM Modules
import { NextRequest } from 'next/server';

// Custom Modules
import {
    rememberAdminExists,
    setupAdminProxy,
    setupRegisterPath
} from '../../../../src/utils/helpers/proxy-admin-setup';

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
        globalThis.adminExists = undefined;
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

    describe('while the install has no admin', () => {
        it('asks the API on every request, so setup is never skipped', async () => {
            answerSetupRequired(true);
            answerSetupRequired(true);

            await setupAdminProxy(requestFor('/'));
            await setupAdminProxy(requestFor('/login'));

            expect(mockAxios).toHaveBeenCalledTimes(2);
            expect(globalThis.adminExists).toBeUndefined();
        });
    });

    describe('once the API has said an admin exists', () => {
        it('remembers it and does not ask again', async () => {
            answerSetupRequired(false);

            await setupAdminProxy(requestFor('/'));
            const second = await setupAdminProxy(requestFor('/login'));
            const third = await setupAdminProxy(requestFor('/organization/123'));

            expect(mockAxios).toHaveBeenCalledTimes(1);
            expect(globalThis.adminExists).toBe(true);
            expect(second.headers.get('x-middleware-next')).toBe('1');
            expect(third.headers.get('x-middleware-next')).toBe('1');
        });

        it('still sends the setup register page to login without asking the API', async () => {
            globalThis.adminExists = true;

            const response = await setupAdminProxy(requestFor(setupRegisterPath));

            expect(mockAxios).not.toHaveBeenCalled();
            expect(response.headers.get('location')).toBe(`${origin}/login`);
        });

        it('lets the setup pages and other pages through without asking the API', async () => {
            globalThis.adminExists = true;

            const responseList = await Promise.all(
                ['/', '/login', '/setup', '/setup/verify'].map((pathname) => setupAdminProxy(requestFor(pathname)))
            );

            expect(mockAxios).not.toHaveBeenCalled();
            responseList.forEach((response) => {
                expect(response.headers.get('location')).toBeNull();
                expect(response.headers.get('x-middleware-next')).toBe('1');
            });
        });
    });

    describe('when the API is asked after setup began', () => {
        it('stops redirecting to setup once the admin has been created', async () => {
            answerSetupRequired(true);
            answerSetupRequired(false);

            const beforeAdmin = await setupAdminProxy(requestFor('/'));
            const afterAdmin = await setupAdminProxy(requestFor('/'));
            const next = await setupAdminProxy(requestFor('/'));

            expect(beforeAdmin.headers.get('location')).toBe(`${origin}${setupRegisterPath}`);
            expect(afterAdmin.headers.get('x-middleware-next')).toBe('1');
            expect(next.headers.get('x-middleware-next')).toBe('1');
            expect(mockAxios).toHaveBeenCalledTimes(2);
        });
    });

    describe('when the API cannot be reached', () => {
        it.each(['/', setupRegisterPath])('lets %s through', async (pathname) => {
            mockAxios.mockRejectedValueOnce(new Error('connect ECONNREFUSED'));

            const response = await setupAdminProxy(requestFor(pathname));

            expect(response.headers.get('location')).toBeNull();
            expect(response.headers.get('x-middleware-next')).toBe('1');
            expect(globalThis.adminExists).toBeUndefined();
        });
    });
});

describe('rememberAdminExists', () => {
    beforeEach(() => {
        mockAxios.mockReset();
        globalThis.adminExists = undefined;
    });

    it('asks the API once', async () => {
        answerSetupRequired(false);

        await rememberAdminExists();

        expect(mockAxios).toHaveBeenCalledTimes(1);
        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/setup-admin`
        });
    });

    it('remembers that an admin exists', async () => {
        answerSetupRequired(false);

        await rememberAdminExists();

        expect(globalThis.adminExists).toBe(true);
    });

    it('remembers nothing while setup is still required', async () => {
        answerSetupRequired(true);

        await rememberAdminExists();

        expect(globalThis.adminExists).toBeUndefined();
    });

    it('remembers nothing, and does not throw, when the API cannot be reached', async () => {
        mockAxios.mockRejectedValueOnce(new Error('connect ECONNREFUSED'));

        await expect(rememberAdminExists()).resolves.toBeUndefined();

        expect(globalThis.adminExists).toBeUndefined();
    });
});
