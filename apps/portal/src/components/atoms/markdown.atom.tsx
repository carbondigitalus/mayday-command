// NPM Modules
import * as React from 'react';
import ReactMarkdown from 'react-markdown';

// Custom Modules
import AccentLink from 'components/atoms/accent-link.atom';

/** The Markdown to show. */
interface MarkdownProps {
    children: string;
}

/** Shows Markdown as formatted text. Raw HTML in it is not rendered, and a link opens in a new tab, styled as an {@link AccentLink}. A single line break
 * is kept, as a plain-text message relies on it. */
export default class Markdown extends React.Component<MarkdownProps> {
    render() {
        return (
            <div className='text-black [&_h1]:font-bold [&_h1]:text-2xl [&_h2]:font-bold [&_h2]:text-xl [&_h3]:font-bold [&_h3]:text-lg [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:whitespace-pre-line [&>*+*]:mt-3 [&_pre]:bg-default-200 [&_pre]:overflow-x-auto [&_pre]:p-2 [&_pre]:rounded-md [&_ul]:list-disc [&_ul]:pl-6'>
                <ReactMarkdown
                    components={{
                        a: ({ children, href }) => <AccentLink href={href}>{children}</AccentLink>
                    }}
                >
                    {this.props.children}
                </ReactMarkdown>
            </div>
        );
    }
}
