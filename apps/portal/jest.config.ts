// Core Modules
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// NPM Modules
import type { Config } from '@jest/types';

/** The shared Next.js Jest config builder from `@mayday-command/jest-config/next`: it applies Next's own Jest setup
 * for the app in `dir`, then layers this app's `overrides` on top. */
type CreateNextJestConfig = (options: {
    dir: string;
    overrides?: Config.InitialOptions;
}) => Promise<Config.InitialOptions>;

/** `require`, for loading the shared builder, which is published as CommonJS, from this ES module. */
const nodeRequire = createRequire(import.meta.url);

/** The shared builder. */
const createNextJestConfig: CreateNextJestConfig = nodeRequire('@mayday-command/jest-config/next').default;

/** This app's folder, which Next reads its config and env files from. */
const dir = dirname(fileURLToPath(import.meta.url));

/** The portal's unit test config. `marked`, which the editor's Markdown support uses, ships only as an ES module, so
 * its CommonJS (UMD) build is mapped in for Jest. Coverage counts every source file except barrel files (`index.ts`, which only
 * re-export), type declarations, and the DTOs, interfaces and plugins under `src/utils`, which hold no logic; pages
 * named `index.tsx` are counted. */
const config: Promise<Config.InitialOptions> = createNextJestConfig({
    dir,
    overrides: {
        collectCoverageFrom: [
            'src/**/*.{ts,tsx,js,jsx}',
            '!src/**/*.d.ts',
            '!src/**/index.ts',
            '!src/utils/dtos/**',
            '!src/utils/interfaces/**',
            '!src/utils/plugins/**'
        ],
        coverageDirectory: 'coverage',
        coveragePathIgnorePatterns: ['/coverage/', '/dist/', '/node_modules/'],
        coverageReporters: ['html', 'lcov', 'text-summary'],
        moduleNameMapper: {
            '^@/(.*)$': '<rootDir>/src/$1',
            '^components/(.*)$': '<rootDir>/src/components/$1',
            '^marked$': '<rootDir>/../../node_modules/@tiptap/markdown/node_modules/marked/lib/marked.umd.js',
            '^utils/(.*)$': '<rootDir>/src/utils/$1'
        },
        modulePaths: ['<rootDir>'],
        reporters: ['default'],
        setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
        testMatch: ['<rootDir>/tests/**/*.test.{ts,tsx}'],
        transform: {
            '^.+\\.(ts|tsx|js|jsx)$': [
                'ts-jest',
                {
                    tsconfig: 'tests/tsconfig.unit.json'
                }
            ]
        }
    }
});

export default config;
