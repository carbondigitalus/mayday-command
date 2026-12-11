// NPM Modules
import { z } from 'zod';

/** Next runs this file in the browser before any of the app's code. Zod tests whether it may use `eval` as soon as a
 * schema is created, which the Content-Security-Policy reports as a violation even though Zod catches the failure, so
 * the test has to be turned off before the shared schemas load. */
z.config({ jitless: true });
