/** Browser tests: real Chrome (WebDriver) against the real portal and a stub API. See tests/e2e/support. */
export default {
    globalSetup: '<rootDir>/tests/e2e/support/global-setup.ts',
    globalTeardown: '<rootDir>/tests/e2e/support/global-teardown.ts',
    rootDir: '.',
    testEnvironment: 'node',
    // the servers start once and the browser tests share them, so the files run one after another
    maxWorkers: 1,
    testMatch: ['<rootDir>/tests/e2e/**/*.e2e-spec.ts'],
    testTimeout: 60 * 1000,
    transform: {
        '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.e2e.json' }]
    }
};
