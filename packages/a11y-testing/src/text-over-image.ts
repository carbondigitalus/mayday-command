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
    /** Which marked element the text belongs to. A field with a placeholder has two pieces of text on one element. */
    index: number;
}

/** Where one line of text sits in the window, in pixels. */
interface TextBox {
    height: number;
    left: number;
    top: number;
    width: number;
}

/** What measuring the text inside an element found. */
export interface TextMeasurement {
    /** The text that has something else drawn over it, such as an open menu, so nobody can read it there. */
    covered: string[];
    /** The contrast of the text that can be read. */
    results: TextContrast[];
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
 * shows only what is behind it. It does that with a constructed style sheet, not a `<style>` tag, so a page whose
 * policy forbids inline styles can be measured too. The blinking caret of a focused field is hidden too. A text field counts as text: its
 * typed text, and its placeholder when it is empty. Only the fill is hidden, so anything drawn in the text colour,
 * such as a border, stays. The scroll position is kept so it can be put back. Answers `null` when the container is
 * not on the page. */
const collectScript = `
    const container = document.querySelector(arguments[0]);

    if (!container) {
        return null;
    }

    window.__contrastScroll = { x: window.scrollX, y: window.scrollY };

    const found = [];
    let marked = 0;

    const isClipped = (element) => {
        for (let parent = element.parentElement; parent; parent = parent.parentElement) {
            const room = parent.getBoundingClientRect();

            if (getComputedStyle(parent).overflow !== 'visible' && (room.width <= 2 || room.height <= 2)) {
                return true;
            }
        }

        return false;
    };

    [container, ...container.querySelectorAll('*')].forEach((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);

        if (box.width <= 1 || box.height <= 1 || style.visibility === 'hidden') {
            return;
        }

        const isField = element.tagName === 'INPUT' && !['button', 'checkbox', 'file', 'hidden', 'radio', 'submit'].includes(element.type);
        const text = isField
            ? ''
            : Array.from(element.childNodes)
                  .filter((node) => node.nodeType === 3 && node.textContent.trim())
                  .map((node) => node.textContent.trim())
                  .join(' ');

        if ((!text && !isField) || isClipped(element)) {
            return;
        }

        const index = marked;
        const size = { fontSize: parseFloat(style.fontSize), fontWeight: Number(style.fontWeight) || 400 };

        marked += 1;
        element.setAttribute('data-contrast-index', String(index));

        if (!isField) {
            found.push({ ...size, color: style.color, description: element.tagName.toLowerCase() + ': ' + text.slice(0, 50), index });
            return;
        }

        if (element.value) {
            found.push({ ...size, color: style.color, description: 'input text: ' + (element.name || element.type), index });
        } else if (element.placeholder) {
            found.push({ ...size, color: getComputedStyle(element, '::placeholder').color, description: 'input placeholder: ' + element.placeholder.slice(0, 40), index });
        }
    });

    const hide = new CSSStyleSheet();

    hide.replaceSync('* { caret-color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; } *::placeholder { -webkit-text-fill-color: transparent !important; }');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, hide];
    window.__contrastHide = hide;

    return found;
`;

/** Scrolls the marked element to the middle of the window, waits for the page to settle, and answers where each
 * line of its own text is (for a text field, the field). Only the text is measured, not the element around it, which
 * may have padding or rounded corners that show something else. A line with another element drawn over its middle,
 * such as an open menu, is left out: nobody can read it there, so it has no contrast to measure. */
const locateScript = `
    const done = arguments[arguments.length - 1];
    const element = document.querySelector('[data-contrast-index="' + arguments[0] + '"]');

    element.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
    requestAnimationFrame(() => requestAnimationFrame(() => {
        const boxes = [];

        const isCovered = (box) => {
            const x = box.left + box.width / 2;
            const y = box.top + box.height / 2;

            if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) {
                return false;
            }

            const top = document.elementFromPoint(x, y);

            return Boolean(top) && !element.contains(top) && !top.contains(element);
        };

        const add = (box) => {
            if (box.width > 0 && box.height > 0 && !isCovered(box)) {
                boxes.push({ height: box.height, left: box.left, top: box.top, width: box.width });
            }
        };

        if (element.tagName === 'INPUT') {
            add(element.getBoundingClientRect());
        } else {
            element.childNodes.forEach((node) => {
                if (node.nodeType !== 3 || !node.textContent.trim()) {
                    return;
                }

                const range = document.createRange();

                range.selectNodeContents(node);
                Array.from(range.getClientRects()).forEach(add);
            });
        }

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

/** Puts the page back as it was: text visible, marks removed, scrolled where it was. */
const restoreScript = `
    if (window.__contrastHide) {
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter((sheet) => sheet !== window.__contrastHide);
        delete window.__contrastHide;
    }

    document.querySelectorAll('[data-contrast-index]').forEach((element) => element.removeAttribute('data-contrast-index'));

    if (window.__contrastScroll) {
        window.scrollTo(window.__contrastScroll.x, window.__contrastScroll.y);
        delete window.__contrastScroll;
    }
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
                typeof block.fontWeight === 'number' &&
                'index' in block &&
                typeof block.index === 'number'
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
 * layer over them are all counted. Axe can't read those backgrounds. Text with something else drawn over its middle,
 * such as an open menu, is listed as covered and not measured, since nobody can read it there. The page is put back as it was afterwards.
 * @throws Error when nothing matches the selector, when the page gives an answer this can't read, or when no
 * pixels can be read behind a piece of text (it is outside the window). */
export async function measureTextContrast(driver: MeasuringDriver, selector: string): Promise<TextMeasurement> {
    const collected = await driver.executeScript(collectScript, selector);

    if (collected === null) {
        throw new Error(`Nothing on the page matches "${selector}".`);
    }

    if (!isTextBlocks(collected)) {
        throw new Error(`The browser did not report the text inside "${selector}".`);
    }

    const covered: string[] = [];
    const results: TextContrast[] = [];

    try {
        for (const block of collected) {
            const boxes = await driver.executeAsyncScript(locateScript, block.index);

            if (!isTextBoxes(boxes)) {
                throw new Error(`${block.description}: the browser did not report where the text is.`);
            }

            if (boxes.length === 0) {
                covered.push(block.description);
                continue;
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

    return { covered, results };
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
