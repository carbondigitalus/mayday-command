/** Accessibility tests: axe in a real Chrome (WebDriver) against the real portal and a stub API. See
 * tests/a11y/support. */
const config = {
    globalSetup: '<rootDir>/tests/a11y/support/global-setup.ts',
    globalTeardown: '<rootDir>/tests/a11y/support/global-teardown.ts',
    /** Files run in this many workers at once. The global setup starts a stub API and a portal for each, on ports of its
     * own, so files in different workers share no state. */
    maxWorkers: 2,
    rootDir: '.',
    testEnvironment: 'node',
    testMatch: ['<rootDir>/tests/a11y/**/*.a11y-spec.ts'],
    testTimeout: 60 * 1000,
    transform: {
        '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.a11y.json' }]
    }
};

export default config;
