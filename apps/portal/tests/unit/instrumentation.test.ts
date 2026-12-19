// Custom Modules
import { register } from '../../src/instrumentation';

/** Stands in for the proxy helper, so the test sees only whether the startup hook calls it. */
const mockRememberAdminExists = jest.fn();

jest.mock('utils/helpers/proxy-admin-setup', () => ({
    rememberAdminExists: (...args: unknown[]) => mockRememberAdminExists(...args)
}));

describe('register', () => {
    /** The runtime Next had set before each test. */
    const originalRuntime = process.env.NEXT_RUNTIME;

    beforeEach(() => {
        mockRememberAdminExists.mockReset();
    });

    afterEach(() => {
        if (originalRuntime === undefined) {
            delete process.env.NEXT_RUNTIME;
        } else {
            process.env.NEXT_RUNTIME = originalRuntime;
        }
    });

    it('checks for the admin once when the server runs on Node.js', async () => {
        process.env.NEXT_RUNTIME = 'nodejs';

        await register();

        expect(mockRememberAdminExists).toHaveBeenCalledTimes(1);
    });

    it('waits for the check to finish', async () => {
        process.env.NEXT_RUNTIME = 'nodejs';
        let finished = false;
        mockRememberAdminExists.mockImplementation(async () => {
            await Promise.resolve();
            finished = true;
        });

        await register();

        expect(finished).toBe(true);
    });

    it('does nothing in the Edge runtime', async () => {
        process.env.NEXT_RUNTIME = 'edge';

        await register();

        expect(mockRememberAdminExists).not.toHaveBeenCalled();
    });
});
