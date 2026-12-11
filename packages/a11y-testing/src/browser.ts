// NPM Modules
import { Builder, WebDriver } from 'selenium-webdriver';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome';

/** The size of the browser window, in pixels. */
export interface Viewport {
    /** Window height. Defaults to 900. */
    height?: number;
    /** Window width. Defaults to 1280, a laptop. Use 375 for a phone and 320 for the reflow check. */
    width?: number;
}

/** A headless Chrome at the given size. Selenium Manager finds or downloads the matching driver. */
export function startBrowser({ height = 900, width = 1280 }: Viewport = {}): Promise<WebDriver> {
    const options = new ChromeOptions();

    options.addArguments('--headless=new', `--window-size=${width},${height}`, '--disable-gpu');

    return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}
