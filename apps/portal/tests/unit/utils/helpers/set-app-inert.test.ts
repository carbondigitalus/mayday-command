// Custom Modules
import { setAppInert } from '@/utils/helpers/set-app-inert';

describe('setAppInert', () => {
    beforeEach(() => {
        document.body.innerHTML = '<div id="__next"></div><div id="portal"></div>';
    });

    it('marks the app root inert', () => {
        setAppInert(true);

        expect(document.getElementById('__next')?.hasAttribute('inert')).toBe(true);
    });

    it('clears the attribute again', () => {
        setAppInert(true);
        setAppInert(false);

        expect(document.getElementById('__next')?.hasAttribute('inert')).toBe(false);
    });

    it('leaves everything outside the app root alone', () => {
        setAppInert(true);

        expect(document.getElementById('portal')?.hasAttribute('inert')).toBe(false);
    });

    it('does nothing when there is no app root', () => {
        document.body.innerHTML = '';

        expect(() => setAppInert(true)).not.toThrow();
    });
});
