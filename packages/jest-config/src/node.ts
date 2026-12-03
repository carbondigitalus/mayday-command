// NPM Modules
import type { Config } from '@jest/types';

// Custom Modules
import { coverageThreshold } from './coverage';

export const nodeJestConfig: Config.InitialOptions = {
    coverageReporters: ['html', 'text-summary'],
    coverageThreshold,
    moduleFileExtensions: ['js', 'json', 'ts'],
    testRegex: '.*\\.test\\.ts$',
    extensionsToTreatAsEsm: ['.ts'],
    transform: {
        '^.+\\.tsx?$': ['ts-jest', { useESM: true }]
    },
    testEnvironment: 'node',
    verbose: true
};
