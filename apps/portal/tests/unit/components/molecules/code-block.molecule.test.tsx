// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import CodeBlock from '@/components/molecules/code-block.molecule';

jest.mock('@heroui/react', () => ({
    Button: ({ children, onPress, ...props }: any) => {
        // `radius` and `size` are HeroUI-only props; keep them off the native element
        const domProps = { ...props };
        delete domProps.radius;
        delete domProps.size;

        return (
            <button {...domProps} onClick={onPress}>
                {children}
            </button>
        );
    }
}));

const code = '<div id="widget">\n    <a href="https://veterandb.com/x">logo</a>\n</div>';

describe('CodeBlock', () => {
    const originalClipboard = navigator.clipboard;
    let writeText: jest.Mock;

    beforeEach(() => {
        jest.useFakeTimers();
        writeText = jest.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    });

    afterEach(() => {
        jest.useRealTimers();
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: originalClipboard });
    });

    it('shows the code, exactly as it will be copied, in a code block', () => {
        const { container } = render(<CodeBlock code={code} />);

        expect(container.querySelector('pre > code')?.textContent).toBe(code);
    });

    it('is described for assistive technology', () => {
        render(<CodeBlock ariaLabel='Black logo widget code' code={code} />);

        expect(screen.getByLabelText('Black logo widget code').tagName).toBe('PRE');
    });

    it('wraps long lines inside the block, keeping the indentation, instead of scrolling sideways', () => {
        render(<CodeBlock code={code} />);

        const block = screen.getByLabelText('Code');

        expect(block).toHaveClass('whitespace-pre-wrap', 'break-words');
        expect(block).not.toHaveClass('overflow-x-auto');
    });

    describe('the variant', () => {
        it('is a dark green block with sand text and a sand Copy button by default, for a light panel', () => {
            render(<CodeBlock code={code} />);

            expect(screen.getByLabelText('Code')).toHaveClass('bg-greenDarkest', 'text-sandLight');
            expect(screen.getByRole('button')).toHaveClass('bg-sandLight', 'text-greenDarkest');
        });

        it('is a sand block with dark green text and a dark green Copy button when light, for a dark panel', () => {
            render(<CodeBlock code={code} variant='light' />);

            const block = screen.getByLabelText('Code');

            expect(block).toHaveClass('bg-sandLight', 'text-greenDarkest');
            expect(block).not.toHaveClass('bg-greenDarkest');
            expect(screen.getByRole('button')).toHaveClass('bg-greenDarkest', 'text-sandLight');
        });

        it('shows the same code either way', () => {
            const { container } = render(<CodeBlock code={code} variant='light' />);

            expect(container.querySelector('pre > code')?.textContent).toBe(code);
        });
    });

    it('has a Copy button that names what it copies', () => {
        render(<CodeBlock ariaLabel='Black logo widget code' code={code} />);

        expect(screen.getByRole('button', { name: 'Copy black logo widget code' })).toHaveTextContent('Copy');
    });

    it('copies the code to the clipboard when Copy is pressed', async () => {
        render(<CodeBlock code={code} />);

        await act(async () => {
            fireEvent.click(screen.getByRole('button'));
        });

        expect(writeText).toHaveBeenCalledWith(code);
    });

    it('says Copied!, and tells assistive technology, after copying, then goes back to Copy', async () => {
        render(<CodeBlock code={code} />);

        await act(async () => {
            fireEvent.click(screen.getByRole('button'));
        });

        expect(screen.getByRole('button')).toHaveTextContent('Copied!');
        expect(screen.getByRole('status')).toHaveTextContent('Code copied to the clipboard.');

        act(() => {
            jest.advanceTimersByTime(2000);
        });

        expect(screen.getByRole('button')).toHaveTextContent('Copy');
        expect(screen.getByRole('status')).toHaveTextContent('');
    });

    it('keeps saying Copied! for the full time after copying again', async () => {
        render(<CodeBlock code={code} />);

        await act(async () => {
            fireEvent.click(screen.getByRole('button'));
        });
        act(() => {
            jest.advanceTimersByTime(1500);
        });
        await act(async () => {
            fireEvent.click(screen.getByRole('button'));
        });
        act(() => {
            jest.advanceTimersByTime(1500);
        });

        expect(screen.getByRole('button')).toHaveTextContent('Copied!');

        act(() => {
            jest.advanceTimersByTime(500);
        });

        expect(screen.getByRole('button')).toHaveTextContent('Copy');
    });

    it('copies with a text field when the page has no clipboard API', async () => {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
        const execCommand = jest.fn().mockReturnValue(true);
        Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand });
        render(<CodeBlock code={code} />);

        await act(async () => {
            fireEvent.click(screen.getByRole('button'));
        });

        expect(execCommand).toHaveBeenCalledWith('copy');
        expect(screen.getByRole('button')).toHaveTextContent('Copied!');
        expect(document.querySelector('textarea')).toBeNull();
    });

    it('does not update after it is removed from the page', async () => {
        const { unmount } = render(<CodeBlock code={code} />);

        await act(async () => {
            fireEvent.click(screen.getByRole('button'));
        });
        unmount();

        expect(() => {
            act(() => {
                jest.advanceTimersByTime(2000);
            });
        }).not.toThrow();
    });
});
