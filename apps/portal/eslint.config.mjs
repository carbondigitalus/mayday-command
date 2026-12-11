// Shared Modules
import { nextJSConfig } from '@mayday-command/eslint-config/next-js';

/** The shared Next.js config, plus `.next-a11y`, `.next-csp`, `.next-e2e` and `.next-integration`: the build
 * directories the Content-Security-Policy spec's build and the accessibility, e2e and integration runs' dev servers
 * write to (they set `NEXT_DIST_DIR`). The shared config already ignores `.next`, but not these, so ESLint would lint
 * Next's generated chunks. */
const config = [
    { ignores: ['.next-a11y/**', '.next-csp/**', '.next-e2e/**', '.next-integration/**'] },
    ...nextJSConfig(import.meta.dirname)
];

export default config;
