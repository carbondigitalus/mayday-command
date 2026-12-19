/** Next runs this once as the server starts. It asks the API whether the install already has an admin, so the proxy
 * can skip that question on page requests. The import is inside the Node.js check because the proxy helper uses
 * `axios`, which doesn't belong in the Edge runtime. */
export async function register() {
    if (process.env.NEXT_RUNTIME === 'nodejs') {
        const { rememberAdminExists } = await import('utils/helpers/proxy-admin-setup');

        await rememberAdminExists();
    }
}
