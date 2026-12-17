// NPM Modules
import type { Config } from '@jest/types';

// Shared Modules
import { nestJestConfig } from '@mayday-command/jest-config/nest';

const config: Config.InitialOptions = {
    ...nestJestConfig,
    collectCoverageFrom: ['src/**/*.ts'],
    coverageDirectory: 'coverage',
    coveragePathIgnorePatterns: ['/.turbo/', '/node_modules/', '/coverage/', '/dist/', 'index\\.ts$', '\\.d\\.ts$'],
    rootDir: '.',
    testRegex: 'tests/unit/.*\\.test\\.ts$'
};

export default config;
