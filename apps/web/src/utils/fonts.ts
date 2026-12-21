// NPM Modules
import { Open_Sans } from 'next/font/google';

/** The brand font, downloaded at build time and served by the site itself, so the page asks no other site for it. Its
 * `variable` class sets `--font-opensans-loaded` to the family it serves. `<html>` carries the class, so overlays
 * rendered outside the page's tree get the font too, and `style.css` turns it into `--font-opensans`. */
const openSans = Open_Sans({
    subsets: ['latin'],
    variable: '--font-opensans-loaded',
    weight: ['400', '600', '700', '800']
});

export default openSans;
