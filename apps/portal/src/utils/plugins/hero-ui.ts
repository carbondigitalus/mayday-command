// NPM Modules
import { heroui } from '@heroui/react';

/** HeroUI's theme, with its mid grey (`default-500` and `foreground-500`, used for unselected tabs, placeholders and
 * hints) and its red (`danger`, used for error messages) darkened so that text in them passes the 4.5:1 contrast
 * ratio on the light backgrounds they sit on. */
export default heroui({
    themes: {
        light: {
            colors: {
                danger: {
                    DEFAULT: '#c70f4f',
                    500: '#c70f4f'
                },
                default: {
                    500: '#63636b'
                },
                foreground: {
                    500: '#63636b'
                }
            }
        }
    }
});
