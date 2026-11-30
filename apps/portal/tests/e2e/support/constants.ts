/** Where the E2E run puts things. Off the usual dev ports, so a running dev server never collides with a test run. */
export const appPort = 3171;
export const stubAPIPort = 3172;

export const appURL = `http://localhost:${appPort}`;
export const loginURL = `${appURL}/login`;
export const registerURL = `${appURL}/register`;
export const stubAPIURL = `http://localhost:${stubAPIPort}`;

/** The dashboard, where a successful login lands. */
export const dashboardURL = `${appURL}/`;

/** The second-factor code the stub accepts. */
export const validMFACode = '123456';
