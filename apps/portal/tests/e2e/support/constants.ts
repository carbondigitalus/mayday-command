/** Where the E2E run puts things. Off the usual dev ports, so a running dev server never collides with a test run. */
export const appPort = 3171;
export const stubAPIPort = 3172;

export const appURL = `http://localhost:${appPort}`;
export const adminAccountsURL = `${appURL}/admin/accounts`;
export const forgotPasswordURL = `${appURL}/password/forgot`;
export const loginURL = `${appURL}/login`;
export const registerURL = `${appURL}/register`;
export const resetPasswordURL = `${appURL}/password/reset`;
export const verifyEmailURL = `${appURL}/verify/email`;
export const ticketsURL = `${appURL}/ticket`;
export const stubAPIURL = `http://localhost:${stubAPIPort}`;

/** The first-run setup spec's own portal, a dev server, and its own stub. Each of its tests needs a portal that starts
 * with no admin, because the portal remembers once it has seen one, so the spec restarts it and shares nothing. */
export const setupAppPort = 3175;
export const setupStubAPIPort = 3176;

export const setupAppURL = `http://localhost:${setupAppPort}`;
export const setupStubAPIURL = `http://localhost:${setupStubAPIPort}`;

/** The CSP spec's own portal, a production build, and its own stub, so it shares no state with the other specs. */
export const cspAppPort = 3173;
export const cspStubAPIPort = 3174;

export const cspAppURL = `http://localhost:${cspAppPort}`;
export const cspStubAPIURL = `http://localhost:${cspStubAPIPort}`;

/** The stub's file storage as the browser reaches it. Another origin than the stub API, as real storage is. */
export const cspStorageURL = `http://127.0.0.1:${cspStubAPIPort}`;

/** The dashboard, where a successful login lands. */
export const dashboardURL = `${appURL}/`;

/** The email verification code the stub accepts. */
export const validEmailCode = '654321';

/** The second-factor code the stub accepts. */
export const validMFACode = '123456';
