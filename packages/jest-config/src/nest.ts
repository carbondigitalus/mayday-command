// NPM Modules
import type { Config } from '@jest/types';

// Custom Modules
import { coverageThreshold } from './coverage';

export const nestJestConfig: Config.InitialOptions = {
    collectCoverageFrom: ['**/*.(t|j)s'],
    coverageDirectory: '../coverage',
    coverageThreshold,
    moduleFileExtensions: ['js', 'json', 'ts'],
    rootDir: 'src',
    testEnvironment: 'node',
    testRegex: '.*\\.test\\.ts$',
    transform: {
        '^.+\\.(t|j)s$': 'ts-jest'
    },
    verbose: true
};
