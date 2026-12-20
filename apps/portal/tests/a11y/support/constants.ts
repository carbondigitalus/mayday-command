/** Where the accessibility run puts things. Off the ports the dev server and the other test runs use. */
export const appPort = 3176;
export const stubAPIPort = 3177;

export const appURL = `http://localhost:${appPort}`;
export const stubAPIURL = `http://localhost:${stubAPIPort}`;

/** A second portal and stub for the pages only a fresh install shows, which are the first-run setup register form.
 * The portal remembers once it has seen an admin, so the stub here never has one and the portal never sees one. */
export const freshAppPort = 3178;
export const freshStubAPIPort = 3179;

export const freshAppURL = `http://localhost:${freshAppPort}`;
export const freshStubAPIURL = `http://localhost:${freshStubAPIPort}`;
