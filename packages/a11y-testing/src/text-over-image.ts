// Custom Modules
import { Color, contrastRatio, parseColor, requiredRatio } from './contrast';

/** The part of a Selenium driver this needs: run a script in the page, wait for one that calls back, and take a
 * screenshot. */
export interface MeasuringDriver {
    executeAsyncScript: (script: string, ...args: unknown[]) => Promise<unknown>;
    executeScript: (script: string, ...args: unknown[]) => Promise<unknown>;
    takeScreenshot: () => Promise<string>;
}

/** What the page reports about one piece of text before its colour is hidden. */
interface TextBlock {
    color: string;
    description: string;
    fontSize: number;
    fontWeight: number;
}

/** Where one line of text sits in the window, in pixels. */
interface TextBox {
    height: number;
    left: number;
    top: number;
    width: number;
}

/** The contrast measured for one piece of text. */
export interface TextContrast {
    /** The tag and the start of the text, such as `p: Built for support teams`. */
    description: string;
    fontSize: number;
    fontWeight: number;
    /** The lowest ratio between the text colour and any pixel behind the text. */
    ratio: number;
    /** The ratio the text has to reach for its size. */
    required: number;
}

/** Finds the container and each element inside it that has text of its own and takes up room on the page (text for
 * screen readers only, and text clipped away by a parent that is a pixel or two wide, is skipped), notes its colour
 * and size, marks it so it can be found again, and makes the fill of all text on the page see-through so a screenshot
 * shows only what is behind it. Only the fill is hidden, so anything drawn in the text colour, such as a border,
 * stays. Answers `null` when the container is not on the page. */
const collectScript = `
    const container = document.querySelector(arguments[0]);

    if (!container) {
        return null;
    }

    const found = [];

    [container, ...container.querySelectorAll('*')].forEach((element) => {
        const text = Array.from(element.childNodes)
            .filter((node) => node.nodeType === 3 && node.textContent.trim())
            .map((node) => node.textContent.trim())
            .join(' ');

        const box = element.getBoundingClientRect();

        if (!text || box.width <= 1 || box.height <= 1 || getComputedStyle(element).visibility === 'hidden') {
            return;
        }

        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
            const room = parent.getBoundingClientRect();

            if (getComputedStyle(parent).overflow !== 'visible' && (room.width <= 2 || room.height <= 2)) {
                return;
            }
        }

        const style = getComputedStyle(element);

        element.setAttribute('data-contrast-index', String(found.length));
        found.push({
            color: style.color,
            description: element.tagName.toLowerCase() + ': ' + text.slice(0, 50),
            fontSize: parseFloat(style.fontSize),
            fontWeight: Number(style.fontWeight) || 400
        });
    });

    const hide = document.createElement('style');

    hide.id = 'contrast-hide-text';
    hide.textContent = '* { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }';
    document.head.appendChild(hide);

    return found;
`;

/** Scrolls the marked element to the middle of the window, waits for the page to settle, and answers where each
 * line of its own text is. Only the text is measured, not the element around it, which may have padding or rounded
 * corners that show something else. */
const locateScript = `
    const done = arguments[arguments.length - 1];
    const element = document.querySelector('[data-contrast-index="' + arguments[0] + '"]');

    element.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
    requestAnimationFrame(() => requestAnimationFrame(() => {
        const boxes = [];

        element.childNodes.forEach((node) => {
            if (node.nodeType !== 3 || !node.textContent.trim()) {
                return;
            }

            const range = document.createRange();

            range.selectNodeContents(node);
            Array.from(range.getClientRects()).forEach((box) => {
                if (box.width > 0 && box.height > 0) {
                    boxes.push({ height: box.height, left: box.left, top: box.top, width: box.width });
                }
            });
        });

        done(boxes);
    }));
`;

/** Draws the screenshot onto a canvas and answers every different colour inside the boxes, each as one number
 * (red * 65536 + green * 256 + blue). */
const sampleScript = `
    const done = arguments[arguments.length - 1];
    const boxes = arguments[1];
    const image = new Image();

    image.onload = () => {
        const canvas = document.createElement('canvas');

        canvas.width = image.width;
        canvas.height = image.height;

        const context = canvas.getContext('2d');

        context.drawImage(image, 0, 0);

        const scale = image.width / window.innerWidth;
        const colors = new Set();

        boxes.forEach((box) => {
            const left = Math.max(0, Math.floor(box.left * scale));
            const top = Math.max(0, Math.floor(box.top * scale));
            const right = Math.min(canvas.width, Math.ceil((box.left + box.width) * scale));
            const bottom = Math.min(canvas.height, Math.ceil((box.top + box.height) * scale));

            if (right <= left || bottom <= top) {
                return;
            }

            const data = context.getImageData(left, top, right - left, bottom - top).data;

            for (let index = 0; index < data.length; index += 4) {
                colors.add(data[index] * 65536 + data[index + 1] * 256 + data[index + 2]);
            }
        });

        done(Array.from(colors));
    };
    image.src = 'data:image/png;base64,' + arguments[0];
`;

/** Puts the page back as it was: text visible, marks removed. */
const restoreScript = `
    const hide = document.getElementById('contrast-hide-text');

    if (hide) {
        hide.remove();
    }

    document.querySelectorAll('[data-contrast-index]').forEach((element) => element.removeAttribute('data-contrast-index'));
`;

/** Whether the page answered the collect script with a list of text blocks. */
function isTextBlocks(value: unknown): value is TextBlock[] {
    return (
        Array.isArray(value) &&
        value.every(
            (block) =>
                typeof block === 'object' &&
                block !== null &&
                'color' in block &&
                typeof block.color === 'string' &&
                'description' in block &&
                typeof block.description === 'string' &&
                'fontSize' in block &&
                typeof block.fontSize === 'number' &&
                'fontWeight' in block &&
                typeof block.fontWeight === 'number'
        )
    );
}

/** Whether the page answered the locate script with where each line of text is. */
function isTextBoxes(value: unknown): value is TextBox[] {
    return (
        Array.isArray(value) &&
        value.every(
            (box) =>
                typeof box === 'object' &&
                box !== null &&
                'height' in box &&
                typeof box.height === 'number' &&
                'left' in box &&
                typeof box.left === 'number' &&
                'top' in box &&
                typeof box.top === 'number' &&
                'width' in box &&
                typeof box.width === 'number'
        )
    );
}

/** Whether the page answered the sample script with a list of packed colours. */
function isPackedColors(value: unknown): value is number[] {
    return Array.isArray(value) && value.every((color) => typeof color === 'number');
}

/** Turns one packed number (red * 65536 + green * 256 + blue) back into a colour. */
export function unpackColor(packed: number): Color {
    return { blue: packed % 256, green: Math.floor(packed / 256) % 256, red: Math.floor(packed / 65536) };
}

/** The lowest contrast ratio between the text colour and any of the colours behind it: the spot where the text is
 * hardest to read.
 * @throws Error when there are no colours to compare. */
export function worstRatio(text: Color, backgrounds: number[]): number {
    if (backgrounds.length === 0) {
        throw new Error('There are no pixels behind the text to measure.');
    }

    return Math.min(...backgrounds.map((packed) => contrastRatio(text, unpackColor(packed))));
}

/** Measures the contrast of every piece of text inside the first element that matches `selector`, against the
 * pixels really drawn behind it: a screenshot taken with all text made see-through, so a photo, a gradient and any
 * layer over them are all counted. Axe can't read those backgrounds. The page is put back as it was afterwards.
 * @throws Error when nothing matches the selector, when the page gives an answer this can't read, or when no
 * pixels can be read behind a piece of text (it is outside the window). */
export async function measureTextContrast(driver: MeasuringDriver, selector: string): Promise<TextContrast[]> {
    const collected = await driver.executeScript(collectScript, selector);

    if (collected === null) {
        throw new Error(`Nothing on the page matches "${selector}".`);
    }

    if (!isTextBlocks(collected)) {
        throw new Error(`The browser did not report the text inside "${selector}".`);
    }

    const results: TextContrast[] = [];

    try {
        for (const [index, block] of collected.entries()) {
            const boxes = await driver.executeAsyncScript(locateScript, index);

            if (!isTextBoxes(boxes)) {
                throw new Error(`${block.description}: the browser did not report where the text is.`);
            }

            const colors = await driver.executeAsyncScript(sampleScript, await driver.takeScreenshot(), boxes);

            if (!isPackedColors(colors) || colors.length === 0) {
                throw new Error(`${block.description}: no pixels could be read behind the text.`);
            }

            results.push({
                description: block.description,
                fontSize: block.fontSize,
                fontWeight: block.fontWeight,
                ratio: worstRatio(parseColor(block.color), colors),
                required: requiredRatio(block.fontSize, block.fontWeight)
            });
        }
    } finally {
        await driver.executeScript(restoreScript);
    }

    return results;
}

/** Describes each piece of text that falls short, one per line, with its ratio, the ratio it needs and its size. */
export function describeShortfalls(label: string, results: TextContrast[]): string[] {
    return results
        .filter((result) => result.ratio < result.required)
        .map(
            (result) =>
                `${label}: ${result.description} is ${result.ratio.toFixed(2)}:1 and needs ${result.required}:1 ` +
                `(${result.fontSize}px, weight ${result.fontWeight})`
        );
}
