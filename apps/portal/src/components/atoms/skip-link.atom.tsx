// NPM Modules
import * as React from 'react';

/** The `id` of the page's content, which the skip link jumps to. Each template gives it to its `<main>`. */
export const mainContentID = 'main-content';

/** A link that is the first thing the keyboard reaches, and shows only while it has focus. It lets someone using a
 * keyboard or a screen reader skip the navigation and go straight to the page's content. */
export default class SkipLink extends React.Component {
    render() {
        return (
            <a
                className='bg-black focus:fixed focus:left-4 focus:not-sr-only focus:px-4 focus:py-3 focus:top-4 focus:z-[100] font-bold rounded-md sr-only text-white uppercase'
                href={`#${mainContentID}`}
            >
                Skip to main content
            </a>
        );
    }
}
