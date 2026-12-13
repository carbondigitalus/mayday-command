// NPM Modules
import { WebDriver } from 'selenium-webdriver';

// Shared Modules
import { startBrowser } from '@mayday-command/a11y-testing';

// Custom Modules
import { openPage } from './support/scan-page';
import { resetTickets } from './support/page-helpers';
import { customerRoutes, Route, signedOutRoutes, staffRoutes } from './support/routes';

describe('Page titles (accessibility)', () => {
    let driver: WebDriver;

    /** Opens each route and lists what is wrong with its title: none, or the same as another route's. */
    const titleProblems = async (routes: Route[]) => {
        const paths = new Map<string, string[]>();
        const problems: string[] = [];

        for (const route of routes) {
            await openPage(driver, route);

            const title = (await driver.getTitle()).trim();

            if (title === '') {
                problems.push(`${route.path}: no title`);
            } else {
                paths.set(title, [...(paths.get(title) ?? []), route.path]);
            }
        }

        paths.forEach((sharing, title) => {
            if (sharing.length > 1) {
                problems.push(`"${title}" is the title of ${sharing.join(', ')}`);
            }
        });

        return problems;
    };

    beforeAll(async () => {
        driver = await startBrowser();
    });

    afterAll(async () => {
        await resetTickets();
        await driver.quit();
    });

    it('T1. every signed-out route has a title of its own', async () => {
        expect(await titleProblems(signedOutRoutes)).toEqual([]);
    });

    it('T2. every customer route has a title of its own', async () => {
        expect(await titleProblems(customerRoutes)).toEqual([]);
    });

    it('T3. every staff and admin route has a title of its own', async () => {
        expect(await titleProblems(staffRoutes)).toEqual([]);
    });
});
