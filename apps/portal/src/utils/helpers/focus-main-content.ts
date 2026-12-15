// Custom Modules
import { mainContentID } from 'components/atoms/skip-link.atom';

/** How many animation frames to wait for the main content, about two seconds. */
const maxFrames = 120;

/** What to wait for before moving focus. */
interface FocusMainOptions {
    /** Also wait until no dialog is on the page, since a closing dialog takes its focus back as it leaves. */
    waitForDialogToClose?: boolean;
}

/** Whether focus is nowhere useful: on the page itself, on something that has left the page, or still on the element
 * it was on when the wait began. A visitor who has moved focus to a field since is not interrupted. */
function isFocusNowhere(origin: Element | null): boolean {
    const current = document.activeElement;

    return !current || current === document.body || !document.contains(current) || current === origin;
}

/** Moves focus to the page's main content once it is on the page, as a browser would after loading a new page. A slow
 * page draws it late, so this waits for it, and gives up quietly after about two seconds. Focus moves only if it is
 * still nowhere by then, so a visitor who has started on a field, or a dialog that handed focus back to the button that
 * opened it, is left alone.
 * @param options What else to wait for.
 * @returns A function that cancels the wait, for when the page changes again or goes away. */
export function focusMainContent(options: FocusMainOptions = {}): () => void {
    const origin = document.activeElement;
    let frame = 0;

    const attempt = (frames: number) => {
        const main = document.getElementById(mainContentID);
        const isDialogOpen = options.waitForDialogToClose && Boolean(document.querySelector('[role="dialog"]'));

        if ((!main || isDialogOpen) && frames < maxFrames) {
            frame = window.requestAnimationFrame(() => attempt(frames + 1));
            return;
        }

        if (main && isFocusNowhere(origin)) {
            main.focus();
        }
    };

    attempt(0);

    return () => window.cancelAnimationFrame(frame);
}
