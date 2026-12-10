/** Where the integration run puts things. Off the dev, e2e and API test ports, so none of them collides with it. */
export const portalPort = 3173;
export const apiPort = 3174;
export const mailPort = 3175;

export const portalURL = `http://localhost:${portalPort}`;
export const apiURL = `http://localhost:${apiPort}`;

export const adminAccountsURL = `${portalURL}/admin/accounts`;
export const loginURL = `${portalURL}/login`;
export const setupRegisterURL = `${portalURL}/setup/register`;

/** The dashboard, where signing in lands. */
export const dashboardURL = `${portalURL}/`;

export const forgotPasswordURL = `${portalURL}/password/forgot`;
