// Core Modules
import { ChildProcess } from 'child_process';
import { Server } from 'http';

// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Custom Modules
import { setupAppPort, setupAppURL, setupStubAPIPort, setupStubAPIURL, validEmailCode } from './support/constants';
import {
    recordedRequests,
    setAdminExists,
    startBrowser,
    waitForButton,
    waitForText,
    waitForURL
} from './support/browser';
import { removeBuildDirectory } from './support/build-directory';
import { startPortal, stopPortal } from './support/servers';
import { startStubAPI } from './support/stub-api';

const dashboardURL = `${setupAppURL}/`;
const loginURL = `${setupAppURL}/login`;
const setupRegisterURL = `${setupAppURL}/setup/register`;

describe('First-run setup (browser)', () => {
    let app: ChildProcess;
    let driver: WebDriver;
    let stubAPI: Server;

    const validPassword = 'Right-Password-1!';

    /** The spec has its own stub and portal, so nothing it changes reaches another spec. */
    const portalOptions = { distDir: '.next-setup', port: setupAppPort, stubAPIURL: setupStubAPIURL };

    beforeAll(async () => {
        stubAPI = await startStubAPI(setupStubAPIPort, setupAppURL);
        driver = await startBrowser();
    }, 60 * 1000);

    afterAll(async () => {
        await driver?.quit();

        if (app) {
            await stopPortal(app);
        }

        await new Promise((resolve) => stubAPI.close(resolve));
        await removeBuildDirectory(portalOptions.distDir);
    });

    /** Each test starts from a fresh install with no admin. The portal remembers once it has seen an admin, so it
     * starts again, with the stub already saying there is none, for each test. */
    beforeEach(
        async () => {
            if (app) {
                await stopPortal(app);
            }

            await setAdminExists(false, setupStubAPIURL);
            app = await startPortal(portalOptions);
        },
        3 * 60 * 1000
    );

    /** Fills every field, with `email` as the admin's email. */
    const fillSetup = async (email: string) => {
        await driver.findElement(By.name('firstName')).sendKeys('Jane');
        await driver.findElement(By.name('lastName')).sendKeys('Doe');
        await driver.findElement(By.name('email')).sendKeys(email);
        await driver.findElement(By.name('password')).sendKeys(validPassword);
        await driver.findElement(By.name('passwordConfirm')).sendKeys(validPassword);
    };

    /** The last admin setup the stub received for this email. */
    const lastSetup = async (email: string) =>
        (await recordedRequests(setupStubAPIURL))
            .filter((request) => request.path === '/account/setup-admin' && request.body.email === email)
            .pop();

    const openSetup = async () => {
        await driver.get(setupRegisterURL);
        await waitForText(driver, 'Establishing Command');
    };

    it('sends any page to setup while the install has no admin', async () => {
        await driver.get(loginURL);

        await waitForURL(driver, '/setup/register');
        await waitForText(driver, 'Establishing Command');
    });

    it('creates the admin, verifies the email, and lands on the dashboard signed in', async () => {
        await openSetup();
        await fillSetup('Admin@Example.com');
        await (await waitForButton(driver, 'Submit')).click();

        await waitForURL(driver, '/setup/verify?token=verify-token');
        expect(await lastSetup('admin@example.com')).toMatchObject({
            body: {
                email: 'admin@example.com',
                firstName: 'Jane',
                lastName: 'Doe',
                password: validPassword,
                passwordConfirm: validPassword
            },
            method: 'POST'
        });

        await driver.findElement(By.name('oneTimePasscode')).sendKeys(validEmailCode);
        await (await waitForButton(driver, 'Verify')).click();

        await waitForText(driver, 'Account Email:');
        expect(await driver.getCurrentUrl()).toBe(dashboardURL);
    });

    it('shows the API error when the email is already used, and leaves the form usable', async () => {
        await openSetup();
        await fillSetup('taken@example.com');
        await (await waitForButton(driver, 'Submit')).click();

        await waitForText(driver, 'An account already uses this email address.');
        expect(await driver.getCurrentUrl()).toBe(setupRegisterURL);
        expect(await (await waitForButton(driver, 'Submit')).isEnabled()).toBe(true);
    });

    it('points to login when another admin finished setup first', async () => {
        await openSetup();
        await fillSetup('second@example.com');
        await setAdminExists(true, setupStubAPIURL);
        await (await waitForButton(driver, 'Submit')).click();

        await waitForText(driver, 'Setup Complete');
        await waitForText(driver, 'This install already has an admin.');
        await driver.findElement(By.linkText('Login')).click();

        await waitForURL(driver, '/login');
    });

    it('sends setup to login once the admin exists', async () => {
        await setAdminExists(true, setupStubAPIURL);

        await driver.get(setupRegisterURL);

        await waitForURL(driver, '/login');
        expect(await driver.getCurrentUrl()).toBe(loginURL);
    });
});
