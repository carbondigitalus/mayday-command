// NPM Modules
import type { Config } from '@jest/types';

// Shared Modules
import { nestJestConfig } from '@mayday-command/jest-config/nest';

const config: Config.InitialOptions = {
    ...nestJestConfig,
    collectCoverageFrom: ['**/*.ts'],
    coveragePathIgnorePatterns: [
        '/node_modules/',
        '/.turbo/',
        '/coverage/',
        '/dist/',
        '/dtos/',
        '/enums/',
        '/interfaces/',
        'index.ts',
        '**/*.d.ts'
    ]
};

export default config;
