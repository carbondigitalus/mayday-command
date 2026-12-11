/** Accessibility tests: axe in a real Chrome (WebDriver) against the production build of the website. See
 * tests/a11y/support. */
const config = {
    globalSetup: '<rootDir>/tests/a11y/support/global-setup.ts',
    globalTeardown: '<rootDir>/tests/a11y/support/global-teardown.ts',
    /** The server starts once and the files share it, so they run one after another. */
    maxWorkers: 1,
    rootDir: '.',
    testEnvironment: 'node',
    testMatch: ['<rootDir>/tests/a11y/**/*.a11y-spec.ts'],
    testTimeout: 60 * 1000,
    transform: {
        '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.a11y.json' }]
    }
};

module.exports = config;
