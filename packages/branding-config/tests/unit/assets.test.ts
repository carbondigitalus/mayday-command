// Core Modules
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

// Custom Modules
import { copyBrandAssets } from '../../src/assets';
import { logoPathPrefix, logos, webFavicon, webPathPrefix } from '../../src/logos';

/** The package's own `assets` folder. */
const assetsDirectory = join(__dirname, '..', '..', 'assets');

describe('copyBrandAssets', () => {
    let publicDirectory: string;

    beforeEach(() => {
        publicDirectory = mkdtempSync(join(tmpdir(), 'branding-config-'));
    });

    afterEach(() => {
        rmSync(publicDirectory, { force: true, recursive: true });
    });

    it('copies every logo to the logo path', () => {
        copyBrandAssets(publicDirectory);

        for (const logo of Object.values(logos)) {
            expect(readFileSync(join(publicDirectory, logo.path))).toEqual(
                readFileSync(join(assetsDirectory, 'logo', logo.file))
            );
        }
    });

    it('copies the favicon to the web path', () => {
        copyBrandAssets(publicDirectory);

        expect(readFileSync(join(publicDirectory, webFavicon.path))).toEqual(
            readFileSync(join(assetsDirectory, 'web', webFavicon.file))
        );
    });

    it('copies no more files than the assets folder holds', () => {
        copyBrandAssets(publicDirectory);

        expect(readdirSync(join(publicDirectory, logoPathPrefix)).sort()).toEqual(
            readdirSync(join(assetsDirectory, 'logo')).sort()
        );
        expect(readdirSync(join(publicDirectory, webPathPrefix)).sort()).toEqual(
            [...readdirSync(join(assetsDirectory, 'web')), 'logo'].sort()
        );
    });

    it('creates the folders when the public folder is empty', () => {
        const missing = join(publicDirectory, 'not', 'yet');

        copyBrandAssets(missing);

        expect(readdirSync(join(missing, logoPathPrefix))).toContain(logos.horizontalBlack.file);
    });

    it('overwrites a file of the same name', () => {
        const target = join(publicDirectory, logos.horizontalBlack.path);
        mkdirSync(join(publicDirectory, logoPathPrefix), { recursive: true });
        writeFileSync(target, 'an old logo');

        copyBrandAssets(publicDirectory);

        expect(readFileSync(target)).toEqual(readFileSync(join(assetsDirectory, 'logo', logos.horizontalBlack.file)));
    });

    it('leaves other files alone', () => {
        const other = join(publicDirectory, logoPathPrefix, 'custom.png');
        mkdirSync(join(publicDirectory, logoPathPrefix), { recursive: true });
        writeFileSync(other, 'not a brand file');

        copyBrandAssets(publicDirectory);

        expect(readFileSync(other, 'utf8')).toBe('not a brand file');
    });

    it('can run again over its own output', () => {
        copyBrandAssets(publicDirectory);

        expect(() => copyBrandAssets(publicDirectory)).not.toThrow();
    });
});
