// Core Modules
import { cpSync } from 'fs';
import { join } from 'path';

// Custom Modules
import { logoPathPrefix, webPathPrefix } from './logos';

/** The package's `assets` folder, which sits beside `src` and `dist`. */
const assetsDirectory = join(__dirname, '..', 'assets');

/** Copies the brand's files into a website's `public` folder, so the site serves them at the paths in `logos.ts`: the
 * logos go to `<publicDirectory>/img/logo` and the favicon to `<publicDirectory>/img`. It creates the folders it needs,
 * overwrites files of the same name, and leaves other files alone. It runs every time the site's config loads, so
 * changing a file in `assets` reaches the site on its next start.
 *
 * This reads and writes files, so it's in its own entry point (`@mayday-command/branding-config/assets`) and only a
 * website's build config should import it. */
export function copyBrandAssets(publicDirectory: string): void {
    cpSync(join(assetsDirectory, 'logo'), join(publicDirectory, logoPathPrefix), { force: true, recursive: true });
    cpSync(join(assetsDirectory, 'web'), join(publicDirectory, webPathPrefix), { force: true, recursive: true });
}
