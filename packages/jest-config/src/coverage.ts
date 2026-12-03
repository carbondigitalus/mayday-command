// NPM Modules
import type { Config } from '@jest/types';

/** The minimum for every kind of coverage. */
const minimum = { branches: 80, functions: 80, lines: 80, statements: 80 };

/** The coverage required in every app and package. The file pattern makes Jest check each source file on its own,
 * so one under-tested file fails the run even when the totals are high. The pattern is resolved from the folder Jest
 * runs in. `global` is required by Jest's type. */
export const coverageThreshold: Config.InitialOptions['coverageThreshold'] = {
    './src/**/*.{js,jsx,ts,tsx}': minimum,
    global: minimum
};
