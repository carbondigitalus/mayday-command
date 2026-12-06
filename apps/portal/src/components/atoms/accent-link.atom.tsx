// NPM Modules
import { Link } from '@heroui/react';
import * as React from 'react';

/** Where the link goes, and what it says. */
interface AccentLinkProps {
    children?: React.ReactNode;
    href?: string;
}

/** A link in the content of a ticket that opens in a new tab. It is black with an underline in the accent color, as the
 * accent color alone is too pale to read as text on white. */
export default class AccentLink extends React.Component<AccentLinkProps> {
    render() {
        return (
            <Link
                className='decoration-2 decoration-safetyYellow font-semibold text-black underline underline-offset-4'
                href={this.props.href}
                rel='noopener noreferrer'
                target='_blank'
            >
                {this.props.children}
            </Link>
        );
    }
}
