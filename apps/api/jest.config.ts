// NPM Modules
import type { Config } from '@jest/types';

// Shared Modules
import { nestJestConfig } from '@mayday-command/jest-config/nest';

const config: Config.InitialOptions = {
    ...nestJestConfig,
    rootDir: '.',
    testRegex: 'tests/unit/.*\\.test\\.ts$',
    transformIgnorePatterns: ['/node_modules/(?!@nestjs/)'],
    /** `isolatedModules` is left off on purpose. With it on, TypeScript compiles each file alone and guards every
     * decorator type with a `typeof` check, which coverage counts as branches no test can reach. The module kind is
     * overridden to CommonJS here, so ts-jest doesn't need it. */
    transform: {
        '^.+\\.(t|j)s$': [
            '<rootDir>/jest.transformer.js',
            {
                tsconfig: {
                    allowJs: true,
                    emitDecoratorMetadata: true,
                    esModuleInterop: true,
                    experimentalDecorators: true,
                    module: 'commonjs'
                }
            }
        ]
    },
    moduleNameMapper: {
        '^src/(.*)$': '<rootDir>/src/$1',
        '^(\\.{1,2}/.*)\\.js$': '$1'
    },
    collectCoverageFrom: [
        'src/**/*.(t|j)s',
        '!src/main.ts',
        '!src/app.docs.generate.ts',
        '!src/**/*.module.ts',
        '!src/**/dto/**',
        '!src/database/**',
        '!src/migrations/**',
        '!src/utils/enums/**',
        '!src/utils/interfaces/**',
        '!src/**/*.d.ts'
    ],
    coverageDirectory: 'coverage'
};

export default config;
