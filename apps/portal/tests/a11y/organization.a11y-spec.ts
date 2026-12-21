// Core Modules
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

// NPM Modules
import { By, WebDriver } from 'selenium-webdriver';

// Shared Modules
import { scan, startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage, scanPage } from './support/scan-page';
import { openTab, pressButton, waitForText, waitUntilSettled } from './support/page-helpers';

describe('Organization (accessibility)', () => {
    let driver: WebDriver;
    let logoFile: string;

    const organizationPath = '/organization/organization-1';
    const organizationAdmin = { organizationRole: 'organization:admin' };
    const ready = By.xpath('//*[@role="tab"][normalize-space(.)="Details"]');

    beforeAll(async () => {
        logoFile = join(mkdtempSync(join(tmpdir(), 'a11y-')), 'logo.png');
        writeFileSync(logoFile, 'not really an image');
        driver = await startBrowser();
    });

    afterAll(async () => {
        await driver.quit();
    });

    it('B4. the organization details have no violations', async () => {
        await scanPage(driver, {
            account: organizationAdmin,
            label: 'organization, details',
            path: organizationPath,
            ready
        });
    });

    it('B5. the organization members have no violations', async () => {
        await openPage(driver, {
            account: { ...organizationAdmin, hasPendingInvitations: true },
            path: organizationPath,
            ready
        });
        await openTab(driver, 'Members');

        await scan(driver, { label: 'organization, members' });
    });

    it('B6. the organization logo upload with an error has no violations', async () => {
        await openPage(driver, { account: organizationAdmin, path: organizationPath, ready });
        await openTab(driver, 'Logo');
        await driver.findElement(By.css('input[type="file"]')).sendKeys(logoFile);
        await pressButton(driver, 'Update Logo');
        await waitForText(driver, 'Error Received');

        await scan(driver, { label: 'organization, logo upload error' });
    });

    it('B7. the delete organization confirmation has no violations', async () => {
        await openPage(driver, { account: organizationAdmin, path: organizationPath, ready });
        await openTab(driver, 'Delete');
        await pressButton(driver, 'Delete Organization');
        await waitUntilSettled(driver);

        await scan(driver, { label: 'organization, delete confirmation' });
    });
});
