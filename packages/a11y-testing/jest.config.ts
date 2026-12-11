// NPM Modules
import type { Config } from '@jest/types';

// Shared Modules
import { nestJestConfig } from '@mayday-command/jest-config/nest';

/** `browser.ts`, `keyboard.ts` and `scan.ts` only drive Chrome, so they are run by the apps' accessibility tests
 * and left out of coverage here. */
const config: Config.InitialOptions = {
    ...nestJestConfig,
    collectCoverageFrom: ['src/**/*.ts'],
    coverageDirectory: 'coverage',
    coveragePathIgnorePatterns: [
        '/.turbo/',
        '/node_modules/',
        '/coverage/',
        '/dist/',
        'browser\\.ts$',
        'index\\.ts$',
        'keyboard\\.ts$',
        'scan\\.ts$',
        '\\.d\\.ts$'
    ],
    rootDir: '.',
    testRegex: 'tests/unit/.*\\.test\\.ts$'
};

export default config;
