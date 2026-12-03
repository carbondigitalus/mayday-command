// NPM Modules
import type { Config } from '@jest/types';

// Custom Modules
import { coverageThreshold } from './coverage';

export const nestJestConfig: Config.InitialOptions = {
    coverageThreshold,
    moduleFileExtensions: ['js', 'json', 'ts'],
    rootDir: 'src',
    testRegex: '.*\\.test\\.ts$',
    transform: {
        '^.+\\.(t|j)s$': 'ts-jest'
    },
    collectCoverageFrom: ['**/*.(t|j)s'],
    coverageDirectory: '../coverage',
    testEnvironment: 'node',
    verbose: true
};
