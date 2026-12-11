// Core Modules
import { TextDecoder, TextEncoder } from 'node:util';

// NPM Modules
import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';

/** jsdom doesn't provide `TextEncoder` or `TextDecoder`, which some libraries under test expect on the global, so
 * Node's are installed in their place. */
Object.assign(globalThis, { TextDecoder, TextEncoder });

/** `waitFor` and `findBy` give up after one second by default, which a form can overrun while every workspace's tests
 * run at once. Kept under Jest's five-second limit, so a real failure still reports what it was waiting for. */
configure({ asyncUtilTimeout: 3000 });

/** The components under test log routine lifecycle and debug messages through `console.log`, `warn` and `error`, and
 * jsdom reports "Not implemented: navigation" through `console.error` whenever a component calls
 * `window.location.assign` or `reload`. None of it is useful test output, so all three are silenced for every test
 * here rather than in each file. A test that asserts on a console call should still spy on it itself.
 *
 * Only these three spies are restored after each test, not every mock with `jest.restoreAllMocks()`, because some
 * test files set up longer-lived spies in `beforeAll` (such as `requestAnimationFrame`) that must survive between the
 * tests in that file. */
let consoleLogSpy: jest.SpyInstance;

/** The silenced `console.warn`; see {@link consoleLogSpy}. */
let consoleWarnSpy: jest.SpyInstance;

/** The silenced `console.error`; see {@link consoleLogSpy}. */
let consoleErrorSpy: jest.SpyInstance;

beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleWarnSpy.mockRestore();
    consoleErrorSpy.mockRestore();
});
