// NPM Modules
import { Builder, WebDriver } from 'selenium-webdriver';
import { Driver as ChromeDriver, Options as ChromeOptions } from 'selenium-webdriver/chrome';

/** The size of the browser window, in pixels. */
export interface Viewport {
    /** Window height. Defaults to 900. */
    height?: number;
    /** Window width. Defaults to 1280, a laptop. Use 375 for a phone and 320 for the reflow check. */
    width?: number;
}

/** A headless Chrome at the given size. Selenium Manager finds or downloads the matching driver.
 *
 * Chrome won't make a window narrower than about 485 pixels, so the page's own viewport is set to the size asked
 * for as well. Without that, a "320 pixel" test would run on a 485 pixel page and miss what only a phone shows. */
export async function startBrowser({ height = 900, width = 1280 }: Viewport = {}): Promise<WebDriver> {
    const options = new ChromeOptions();

    options.addArguments('--headless=new', `--window-size=${width},${height}`, '--disable-gpu');

    const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();

    if (driver instanceof ChromeDriver) {
        await driver.sendDevToolsCommand('Emulation.setDeviceMetricsOverride', {
            deviceScaleFactor: 1,
            height,
            mobile: false,
            width
        });
    }

    return driver;
}
