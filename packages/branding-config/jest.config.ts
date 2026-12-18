// NPM Modules
import type { Config } from '@jest/types';

// Shared Modules
import { nestJestConfig } from '@mayday-command/jest-config/nest';

/** `a11y-testing` is a symlink to a folder outside `node_modules`, so Jest would otherwise compile its built files. They
 * are already JavaScript. */
const config: Config.InitialOptions = {
    ...nestJestConfig,
    collectCoverageFrom: ['src/**/*.ts'],
    coverageDirectory: 'coverage',
    coveragePathIgnorePatterns: ['/.turbo/', '/node_modules/', '/coverage/', '/dist/', 'index\\.ts$', '\\.d\\.ts$'],
    rootDir: '.',
    testRegex: 'tests/unit/.*\\.test\\.ts$',
    transformIgnorePatterns: ['/node_modules/', '/a11y-testing/dist/']
};

export default config;
