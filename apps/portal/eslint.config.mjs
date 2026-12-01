// Shared Modules
import { nextJSConfig } from '@mayday-command/eslint-config/next-js';

/** The shared Next.js config, plus `.next-e2e`: the build directory the e2e run's dev server writes to (it sets
 * `NEXT_DIST_DIR`). The shared config already ignores `.next`, but not this one, so ESLint would lint Next's
 * generated chunks. */
const config = [{ ignores: ['.next-e2e/**'] }, ...nextJSConfig(import.meta.dirname)];

export default config;
