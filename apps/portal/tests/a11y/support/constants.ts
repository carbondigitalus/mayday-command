/** How far apart each worker's ports are, so a worker's four ports never meet another worker's. */
const portStep = 10;

/** Where one worker's servers listen, and the build directories its portals keep to themselves. */
export interface WorkerEndpoints {
    appDistDir: string;
    appPort: number;
    appURL: string;
    freshAppDistDir: string;
    freshAppPort: number;
    freshAppURL: string;
    freshStubAPIPort: number;
    freshStubAPIURL: string;
    stubAPIPort: number;
    stubAPIURL: string;
}

/** Where the accessibility run puts things for a worker, numbered from 1 as Jest numbers them. Off the ports the dev
 * server and the other test runs use. The first worker's ports are the base ports; each later worker's are
 * `portStep` higher.
 *
 * A second portal and stub serve the pages only a fresh install shows, which are the first-run setup register form.
 * The portal remembers once it has seen an admin, so the stub there never has one and the portal never sees one. */
export function endpointsFor(worker: number): WorkerEndpoints {
    const offset = (worker - 1) * portStep;
    const appPort = 3176 + offset;
    const freshAppPort = 3178 + offset;
    const freshStubAPIPort = 3179 + offset;
    const stubAPIPort = 3177 + offset;

    return {
        appDistDir: `.next-a11y-${worker}`,
        appPort,
        appURL: `http://localhost:${appPort}`,
        freshAppDistDir: `.next-setup-${worker}`,
        freshAppPort,
        freshAppURL: `http://localhost:${freshAppPort}`,
        freshStubAPIPort,
        freshStubAPIURL: `http://localhost:${freshStubAPIPort}`,
        stubAPIPort,
        stubAPIURL: `http://localhost:${stubAPIPort}`
    };
}

/** The servers of the worker this file runs in. `JEST_WORKER_ID` is unset outside a Jest worker, such as in the global
 * setup, and the first worker's are used then. */
export const {
    appPort,
    appURL,
    freshAppPort,
    freshAppURL,
    freshStubAPIPort,
    freshStubAPIURL,
    stubAPIPort,
    stubAPIURL
} = endpointsFor(Number(process.env.JEST_WORKER_ID ?? 1));
