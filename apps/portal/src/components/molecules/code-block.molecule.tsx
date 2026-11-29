// NPM Modules
import { Button } from '@heroui/react';
import * as React from 'react';

interface ComponentProps {
    /** Describes the code for assistive technology, e.g. "Black logo widget code". */
    ariaLabel?: string;
    /** The code to show, and to copy exactly as it is shown. */
    code: string;
    /** The color of the block itself: `dark` (the default) for a light panel, `light` for a dark one, so it stands out
     * from the panel it sits on. */
    variant?: 'dark' | 'light';
}

interface ComponentState {
    isCopied: boolean;
}

/** How long the Copy button says "Copied!", in milliseconds. */
const copiedDuration = 2000;

/** A block of code, with a button that copies it to the clipboard. Long lines wrap inside the block, keeping their
 * indentation, so the code never runs past its container. */
export default class CodeBlock extends React.Component<ComponentProps, ComponentState> {
    static defaultProps = {
        ariaLabel: 'Code',
        variant: 'dark'
    };

    private resetTimer: ReturnType<typeof setTimeout> | null = null;

    constructor(props: ComponentProps) {
        super(props);

        this.state = {
            isCopied: false
        };

        this.handleCopy = this.handleCopy.bind(this);
    }

    componentWillUnmount() {
        if (this.resetTimer) {
            clearTimeout(this.resetTimer);
        }
    }

    /** Copies with a hidden text field when the page has no clipboard API, as on a page that isn't secure. */
    private copyWithTextField(text: string) {
        const field = document.createElement('textarea');

        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        document.body.removeChild(field);
    }

    private async handleCopy() {
        if (navigator.clipboard) {
            await navigator.clipboard.writeText(this.props.code);
        } else {
            this.copyWithTextField(this.props.code);
        }

        this.setState({ isCopied: true });

        if (this.resetTimer) {
            clearTimeout(this.resetTimer);
        }

        this.resetTimer = setTimeout(() => this.setState({ isCopied: false }), copiedDuration);
    }

    render() {
        const { ariaLabel, code, variant } = this.props;
        const { isCopied } = this.state;
        const isLight = variant === 'light';

        return (
            <div className='relative'>
                <Button
                    aria-label={`Copy ${ariaLabel.toLowerCase()}`}
                    className={`absolute font-bold right-3 top-3 uppercase z-10 ${isLight ? 'bg-greenDarkest text-sandLight' : 'bg-sandLight text-greenDarkest'}`}
                    onPress={this.handleCopy}
                    radius='sm'
                    size='sm'
                >
                    {isCopied ? 'Copied!' : 'Copy'}
                </Button>
                <span aria-live='polite' className='sr-only' role='status'>
                    {isCopied ? 'Code copied to the clipboard.' : ''}
                </span>
                <pre
                    aria-label={ariaLabel}
                    className={`break-words font-mono leading-relaxed p-6 pr-28 rounded-lg text-sm whitespace-pre-wrap ${isLight ? 'bg-sandLight text-greenDarkest' : 'bg-greenDarkest text-sandLight'}`}
                >
                    <code>{code}</code>
                </pre>
            </div>
        );
    }
}
