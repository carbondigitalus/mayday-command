/** The ID of the element Next.js renders the whole app into. */
const appRootID = '__next';

/** Marks the app root `inert` (or clears it) while a modal is open. The modal renders in a portal outside the app root,
 * so it isn't affected. HeroUI hides the rest of the page with `aria-hidden` alone, which leaves its links and buttons
 * focusable under a hidden parent; `inert` makes them unreachable and hidden to assistive technology together. */
export function setAppInert(isInert: boolean): void {
    document.getElementById(appRootID)?.toggleAttribute('inert', isInert);
}
