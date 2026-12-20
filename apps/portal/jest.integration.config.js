/** Integration tests: real Chrome (WebDriver) against the real portal and the real API, with PostgreSQL, Redis and
 * storage in Docker and a mail server of the tests' own. See tests/integration/support. */
const config = {
    globalSetup: '<rootDir>/tests/integration/support/global-setup.ts',
    globalTeardown: '<rootDir>/tests/integration/support/global-teardown.ts',
    /** The servers start once and the files share them and one database, so they run one after another. */
    maxWorkers: 1,
    rootDir: '.',
    setupFiles: ['<rootDir>/tests/integration/support/set-environment.ts'],
    testEnvironment: 'node',
    testMatch: ['<rootDir>/tests/integration/**/*.integration-spec.ts'],
    /** Runs the first-run setup spec first, while the portal has not yet seen an admin. */
    testSequencer: '<rootDir>/tests/integration/support/sequencer.cjs',
    testTimeout: 120 * 1000,
    transform: {
        '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.integration.json' }]
    }
};

export default config;
