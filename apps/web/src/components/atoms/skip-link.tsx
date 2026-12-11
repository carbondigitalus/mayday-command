// NPM Modules
import React from 'react';

/** Props for {@link SkipLink}. */
interface ComponentProps {
    /** The `id` of the element the link jumps to, which must be able to take focus. */
    targetID: string;
}

/** A link that is the first thing the keyboard reaches, and shows only while it has focus. It lets someone using a
 * keyboard or a screen reader skip the navigation and go straight to the page's content. */
export default class SkipLink extends React.Component<ComponentProps> {
    render() {
        return (
            <a
                className='bg-black focus:fixed focus:left-4 focus:not-sr-only focus:px-4 focus:py-3 focus:top-4 focus:z-[100] font-bold rounded-md sr-only text-white uppercase'
                href={`#${this.props.targetID}`}
            >
                Skip to main content
            </a>
        );
    }
}
