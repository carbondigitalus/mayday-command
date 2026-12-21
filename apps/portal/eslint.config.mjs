// Shared Modules
import { nextJSConfig } from '@mayday-command/eslint-config/next-js';

/** The shared Next.js config, plus `.next-a11y-*`, `.next-csp`, `.next-e2e`, `.next-integration` and `.next-setup-*`:
 * the build directories the Content-Security-Policy spec's build and the accessibility, e2e, integration and first-run
 * setup runs' dev servers write to (they set `NEXT_DIST_DIR`). The accessibility run keeps a pair for each of its
 * workers. The shared config already ignores `.next`, but not these, so ESLint would lint Next's generated chunks. */
const config = [
    { ignores: ['.next-a11y*/**', '.next-csp/**', '.next-e2e/**', '.next-integration/**', '.next-setup*/**'] },
    ...nextJSConfig(import.meta.dirname)
];

export default config;
