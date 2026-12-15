// NPM Modules
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import MessageEditor from '@/components/molecules/message-editor.molecule';

/** HeroUI's button ripple loads its animation with a dynamic import, which Jest can't run. */
jest.mock('@heroui/ripple', () => ({
    Ripple: () => null,
    useRipple: () => ({ onClear: jest.fn(), onPress: jest.fn(), ripples: [] })
}));

/** Keeps the Markdown the way a parent form would. */
class Holder extends React.Component<{ initial?: string; onChange?: (markdown: string) => void }, { value: string }> {
    state = { value: this.props.initial ?? '' };

    render() {
        return (
            <>
                <MessageEditor
                    errorMessage={this.state.value === 'bad' ? 'Please write a message.' : undefined}
                    id='message'
                    label='Message'
                    onChange={(value) => {
                        this.setState({ value });
                        this.props.onChange?.(value);
                    }}
                    placeholder='Write here.'
                    value={this.state.value}
                />
                <button onClick={() => this.setState({ value: '' })} type='button'>
                    empty it
                </button>
                <button onClick={() => this.setState({ value: 'bad' })} type='button'>
                    make it bad
                </button>
                <output aria-label='parent value'>{this.state.value}</output>
            </>
        );
    }
}

/** jsdom has no layout, which the editor asks about when it scrolls the cursor into view. */
beforeAll(() => {
    const noRects = { item: () => null, length: 0 } as unknown as DOMRectList;

    Range.prototype.getClientRects = () => noRects;
    Range.prototype.getBoundingClientRect = () => new DOMRect();
});

const editingArea = () => screen.getByRole('textbox', { name: 'Message' });

describe('MessageEditor', () => {
    it('shows the Markdown it is given as formatted text', async () => {
        render(<Holder initial='Hello **world**' />);

        await waitFor(() => expect(editingArea().querySelector('strong')?.textContent).toBe('world'));
        expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeTruthy();
    });

    it('draws a ring around the editing area while it has focus', async () => {
        const { container } = render(<Holder />);

        await waitFor(() => expect(editingArea()).toBeTruthy());

        expect(container.querySelector('[class*="tiptap:focus-visible]:ring-2"]')).toBeTruthy();
    });

    it('reports Markdown when the formatting changes', async () => {
        const onChange = jest.fn();

        render(<Holder onChange={onChange} />);
        await screen.findByRole('toolbar', { name: 'Formatting' });

        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Bulleted list' })));

        await waitFor(() => expect(onChange).toHaveBeenCalled());
        expect(onChange.mock.calls.at(-1)?.[0]).toMatch(/^- /);
        expect(screen.getByRole('button', { name: 'Bulleted list' }).getAttribute('aria-pressed')).toBe('true');
    });

    it.each([
        ['H1 heading', '# Title'],
        ['H2 heading', '## Title'],
        ['H3 heading', '### Title']
    ])('has a %s button, which makes the line a heading', async (name, markdown) => {
        const onChange = jest.fn();

        render(<Holder initial='Title' onChange={onChange} />);
        await waitFor(() => expect(editingArea().textContent).toContain('Title'));
        await act(async () => fireEvent.click(screen.getByRole('button', { name })));

        await waitFor(() => expect(onChange.mock.calls.at(-1)?.[0].trim()).toBe(markdown));
        expect(screen.getByRole('button', { name }).getAttribute('aria-pressed')).toBe('true');
    });

    it.each([
        ['Numbered list', /^1\. /],
        ['Code block', /^```/]
    ])('has a %s button', async (name, pattern) => {
        const onChange = jest.fn();

        render(<Holder onChange={onChange} />);
        await screen.findByRole('toolbar', { name: 'Formatting' });
        await act(async () => fireEvent.click(screen.getByRole('button', { name })));

        await waitFor(() => expect(onChange.mock.calls.at(-1)?.[0]).toMatch(pattern));
    });

    it('has bold and italic buttons that press without changing the text', async () => {
        render(<Holder />);
        await screen.findByRole('toolbar', { name: 'Formatting' });
        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Bold' })));
        await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Italic' })));

        expect(screen.getByRole('button', { name: 'Bold' }).getAttribute('aria-pressed')).toBe('true');
        expect(screen.getByRole('button', { name: 'Italic' }).getAttribute('aria-pressed')).toBe('true');
    });

    it('replaces what it shows when the parent changes the Markdown', async () => {
        render(<Holder initial='Hello **world**' />);
        await waitFor(() => expect(editingArea().querySelector('strong')).toBeTruthy());

        fireEvent.click(screen.getByRole('button', { name: 'empty it' }));

        await waitFor(() => expect(editingArea().querySelector('strong')).toBeNull());
    });

    describe('links', () => {
        afterEach(() => jest.restoreAllMocks());

        it('does nothing when the prompt is cancelled', async () => {
            const prompt = jest.spyOn(window, 'prompt').mockReturnValue(null);
            const onChange = jest.fn();

            render(<Holder onChange={onChange} />);
            await screen.findByRole('toolbar', { name: 'Formatting' });
            await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Link' })));

            expect(prompt).toHaveBeenCalled();
            expect(onChange).not.toHaveBeenCalled();
        });

        it('asks for an address each time, and copes with an address or an empty answer', async () => {
            const prompt = jest
                .spyOn(window, 'prompt')
                .mockReturnValueOnce('https://example.com')
                .mockReturnValueOnce('');
            render(<Holder initial='click here' />);
            await waitFor(() => expect(editingArea().textContent).toContain('click here'));

            await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Link' })));
            await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Link' })));

            expect(prompt).toHaveBeenCalledTimes(2);
            expect(screen.getByRole('toolbar', { name: 'Formatting' })).toBeTruthy();
        });
    });

    describe('Markdown view', () => {
        it('swaps to a plain box holding the Markdown, edits it, and swaps back', async () => {
            const onChange = jest.fn();

            render(<Holder initial='Hello **world**' onChange={onChange} />);
            await waitFor(() => expect(editingArea().querySelector('strong')).toBeTruthy());

            fireEvent.click(screen.getByRole('switch', { name: 'Markdown' }));

            const box = screen.getByRole('textbox', { name: 'Message (Markdown)' }) as HTMLTextAreaElement;

            expect(box.value).toBe('Hello **world**');
            expect(screen.queryByRole('toolbar')).toBeNull();

            fireEvent.change(box, { target: { value: 'Now _italic_' } });

            expect(onChange).toHaveBeenLastCalledWith('Now _italic_');

            fireEvent.click(screen.getByRole('switch', { name: 'Markdown' }));

            await waitFor(() => expect(editingArea().querySelector('em')?.textContent).toBe('italic'));
        });
    });

    it('shows an error message under the field in either view', async () => {
        render(<Holder />);
        await screen.findByRole('toolbar', { name: 'Formatting' });
        fireEvent.click(screen.getByRole('button', { name: 'make it bad' }));

        expect(screen.getByRole('alert').textContent).toBe('Please write a message.');

        fireEvent.click(screen.getByRole('switch', { name: 'Markdown' }));

        expect(screen.getByRole('alert').textContent).toBe('Please write a message.');
    });

    it('marks the editing area invalid and described by the message while there is an error', async () => {
        render(<Holder />);
        await screen.findByRole('toolbar', { name: 'Formatting' });

        expect(editingArea().getAttribute('aria-invalid')).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: 'make it bad' }));

        await waitFor(() => expect(editingArea().getAttribute('aria-invalid')).toBe('true'));
        expect(editingArea().getAttribute('aria-describedby')).toBe('message-error');
        expect(document.getElementById('message-error')?.textContent).toBe('Please write a message.');

        fireEvent.click(screen.getByRole('button', { name: 'empty it' }));

        await waitFor(() => expect(editingArea().getAttribute('aria-invalid')).toBeNull());
        expect(editingArea().getAttribute('aria-describedby')).toBeNull();
    });

    it('can be removed from the page', async () => {
        const { unmount } = render(<Holder />);

        await screen.findByRole('toolbar', { name: 'Formatting' });

        expect(() => unmount()).not.toThrow();
    });
});
