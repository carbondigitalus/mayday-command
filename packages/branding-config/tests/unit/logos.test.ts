// Core Modules
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

// Custom Modules
import { brand } from '../../src/brand';
import { logoPathPrefix, logos, webFavicon, webPathPrefix } from '../../src/logos';

/** The package's own `assets` folder. */
const assetsDirectory = join(__dirname, '..', '..', 'assets');

/** The first eight bytes of every PNG file. */
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Reads the width and height a PNG file states in its header, where the first chunk (`IHDR`) holds them. */
function readPNGSize(file: string): { height: number; width: number } {
    const bytes = readFileSync(file);

    expect(bytes.subarray(0, 8)).toEqual(pngSignature);

    return { height: bytes.readUInt32BE(20), width: bytes.readUInt32BE(16) };
}

describe('logos', () => {
    const entries = Object.entries(logos);

    it.each(entries)('has the file for %s', (_, logo) => {
        expect(existsSync(join(assetsDirectory, 'logo', logo.file))).toBe(true);
    });

    it.each(entries)('states the real size of %s', (_, logo) => {
        expect(readPNGSize(join(assetsDirectory, 'logo', logo.file))).toEqual({
            height: logo.height,
            width: logo.width
        });
    });

    it.each(entries)('serves %s from the logo path', (_, logo) => {
        expect(logo.path).toBe(`${logoPathPrefix}/${logo.file}`);
    });

    it.each(entries)('describes %s with the brand name', (_, logo) => {
        expect(logo.alt).toContain(brand.name);
    });

    it('lists every file in the logo folder', () => {
        const listed = Object.values(logos)
            .map((logo) => logo.file)
            .sort();

        expect(readdirSync(join(assetsDirectory, 'logo')).sort()).toEqual(listed);
    });

    it('uses each file once', () => {
        const files = Object.values(logos).map((logo) => logo.file);

        expect(new Set(files).size).toBe(files.length);
    });
});

describe('webFavicon', () => {
    it('has its file', () => {
        expect(existsSync(join(assetsDirectory, 'web', webFavicon.file))).toBe(true);
    });

    it('is the only file in the web folder', () => {
        expect(readdirSync(join(assetsDirectory, 'web'))).toEqual([webFavicon.file]);
    });

    it('is served from the web path', () => {
        expect(webFavicon.path).toBe(`${webPathPrefix}/${webFavicon.file}`);
    });
});
