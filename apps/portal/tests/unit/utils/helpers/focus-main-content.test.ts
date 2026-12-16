import { focusMainContent } from '@/utils/helpers/focus-main-content';

describe('focusMainContent', () => {
    let queue: (FrameRequestCallback | null)[];

    /** Runs the frames asked for so far, one round. */
    const runFrame = () => {
        const callbacks = queue;

        queue = [];
        callbacks.forEach((callback) => callback?.(0));
    };

    /** Runs this many rounds of frames. */
    const runFrames = (count: number) => {
        for (let frame = 0; frame < count; frame += 1) {
            runFrame();
        }
    };

    const addMain = () => {
        const main = document.createElement('main');

        main.id = 'main-content';
        main.tabIndex = -1;
        document.body.appendChild(main);

        return main;
    };

    beforeEach(() => {
        queue = [];
        jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => queue.push(callback));
        jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
            queue[id - 1] = null;
        });
    });

    afterEach(() => {
        jest.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('focuses the main content at once when it is there and focus is nowhere', () => {
        const main = addMain();

        focusMainContent();

        expect(document.activeElement).toBe(main);
    });

    it('waits for a page that draws its main content late', () => {
        focusMainContent();
        runFrame();
        runFrame();

        const main = addMain();

        runFrame();

        expect(document.activeElement).toBe(main);
    });

    it('gives up quietly when the main content never appears', () => {
        focusMainContent();

        for (let frame = 0; frame < 130; frame += 1) {
            runFrame();
        }

        expect(document.activeElement).toBe(document.body);
        expect(queue).toHaveLength(0);
    });

    it('leaves focus alone when a visitor has moved it to a field in the meantime', () => {
        const main = addMain();
        const input = document.createElement('input');

        document.body.appendChild(input);
        focusMainContent({ waitForDialogToClose: true });

        const dialog = document.createElement('div');

        dialog.setAttribute('role', 'dialog');
        document.body.appendChild(dialog);
        input.focus();
        dialog.remove();
        runFrames(5);

        expect(document.activeElement).toBe(input);
        expect(document.activeElement).not.toBe(main);
    });

    it('moves focus when the element that had it has left the page', () => {
        const link = document.createElement('a');

        link.href = '/old';
        document.body.appendChild(link);
        link.focus();
        focusMainContent();
        link.remove();

        const main = addMain();

        runFrame();

        expect(document.activeElement).toBe(main);
    });

    it('waits for a dialog to leave the page, and a few frames more, when asked to', () => {
        const dialog = document.createElement('div');
        const main = addMain();

        dialog.setAttribute('role', 'dialog');
        document.body.appendChild(dialog);
        focusMainContent({ waitForDialogToClose: true });
        runFrames(5);

        expect(document.activeElement).not.toBe(main);

        dialog.remove();
        runFrame();

        expect(document.activeElement).not.toBe(main);

        runFrames(4);

        expect(document.activeElement).toBe(main);
    });

    it('leaves focus on the button a dialog hands it back to as it leaves', () => {
        const dialog = document.createElement('div');
        const trigger = document.createElement('button');

        addMain();
        dialog.setAttribute('role', 'dialog');
        document.body.append(trigger, dialog);
        focusMainContent({ waitForDialogToClose: true });
        dialog.remove();
        runFrame();
        trigger.focus();
        runFrames(5);

        expect(document.activeElement).toBe(trigger);
    });

    it('does not wait for a dialog unless asked to', () => {
        const dialog = document.createElement('div');
        const main = addMain();

        dialog.setAttribute('role', 'dialog');
        document.body.appendChild(dialog);
        focusMainContent();

        expect(document.activeElement).toBe(main);
    });

    it('stops when cancelled', () => {
        const cancel = focusMainContent();

        cancel();
        addMain();
        runFrame();

        expect(document.activeElement).toBe(document.body);
    });
});
