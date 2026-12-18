// NPM Modules
import React from 'react';

// Shared Modules
import { logos } from '@mayday-command/branding-config';

interface PageProps {
    /** Background color behind the spinner */
    bgColor?: string;
    opacity?: number;
    showSpinner: boolean;
    /** Optional logo width in pixels */
    size?: number;
}

export default class Spinner extends React.Component<PageProps> {
    static defaultProps = {
        opacity: 0.95,
        size: 250,
        bgColor: 'bg-black'
    };

    constructor(props: PageProps) {
        super(props);
    }

    render() {
        const { bgColor, opacity, showSpinner, size } = this.props;

        if (!showSpinner) return null;

        return (
            // z-[100]: HeroUI's Modal portals to document.body at z-50 — a
            // sibling z-50 here would lose to it on DOM order alone, since
            // the modal portal always mounts after this component's tree.
            // The spinner is meant to block everything, modal included.
            <div
                aria-label='Loading'
                role='status'
                className={`fixed inset-0 flex flex-col items-center justify-center ${bgColor} z-100`}
                style={{ opacity: opacity }}
            >
                <img
                    src={logos.horizontalWhite.path}
                    alt='Loading...'
                    className='animate-pulse'
                    style={{ height: 'auto', width: size }}
                />
                <p className='font-bold text-3xl text-white'>Loading...</p>
            </div>
        );
    }
}
