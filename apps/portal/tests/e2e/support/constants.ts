/** Where the E2E run puts things. Off the usual dev ports, so a running dev server never collides with a test run. */
export const appPort = 3171;
export const stubAPIPort = 3172;

export const appURL = `http://localhost:${appPort}`;
export const adminAccountsURL = `${appURL}/admin/accounts`;
export const forgotPasswordURL = `${appURL}/password/forgot`;
export const loginURL = `${appURL}/login`;
export const registerURL = `${appURL}/register`;
export const resetPasswordURL = `${appURL}/password/reset`;
export const setupRegisterURL = `${appURL}/setup/register`;
export const setupVerifyURL = `${appURL}/setup/verify`;
export const verifyEmailURL = `${appURL}/verify/email`;
export const ticketsURL = `${appURL}/ticket`;
export const stubAPIURL = `http://localhost:${stubAPIPort}`;

/** The dashboard, where a successful login lands. */
export const dashboardURL = `${appURL}/`;

/** The email verification code the stub accepts. */
export const validEmailCode = '654321';

/** The second-factor code the stub accepts. */
export const validMFACode = '123456';
