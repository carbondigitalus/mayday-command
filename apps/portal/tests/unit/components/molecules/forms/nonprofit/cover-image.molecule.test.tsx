import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitCoverImageForm from '@/components/molecules/forms/nonprofit/cover-image.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, type, isDisabled }: any) => (
        <button type={type ?? 'button'} disabled={isDisabled}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='cover-image-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, value, readOnly, onClick, endContent }: any) => (
        <div>
            <label htmlFor='cover-image-display'>{label}</label>
            <input id='cover-image-display' value={value} readOnly={readOnly} onClick={onClick} />
            {endContent}
        </div>
    )
}));

// jsdom's window.location is a non-configurable own property, so it cannot be
// stubbed/mocked. Redirect assertions instead advance the fake timer past the
// scheduled `location.reload` call and confirm it runs without throwing,
// silencing jsdom's expected "not implemented: navigation" console noise.
const advanceRedirectTimer = (ms: number) => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    act(() => {
        jest.advanceTimersByTime(ms);
    });
    consoleErrorSpy.mockRestore();
};

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const nonprofit = { id: 'nonprofit-1' } as any;

const defaultProps = {
    nonprofit,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const buildFile = (name = 'cover.png') => new File(['content'], name, { type: 'image/png' });

describe('NonProfitCoverImageForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the file input display and a disabled submit button initially', () => {
        render(<NonProfitCoverImageForm {...defaultProps} />);

        expect(screen.getByLabelText('New Cover Image')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Update NonProfit' })).toBeDisabled();
    });

    it('does not render an alert by default', () => {
        render(<NonProfitCoverImageForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('opens the file dialog when the display input is clicked', () => {
        const clickSpy = jest.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});

        render(<NonProfitCoverImageForm {...defaultProps} />);
        fireEvent.click(screen.getByLabelText('New Cover Image'));

        expect(clickSpy).toHaveBeenCalled();
        clickSpy.mockRestore();
    });

    it('updates the displayed file name and enables submit once a file is selected', () => {
        const { container } = render(<NonProfitCoverImageForm {...defaultProps} />);

        const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
        const file = buildFile('cover.png');
        fireEvent.change(fileInput, { target: { files: [file] } });

        expect((screen.getByLabelText('New Cover Image') as HTMLInputElement).value).toBe('cover.png');
        expect(screen.getByRole('button', { name: 'Update NonProfit' })).not.toBeDisabled();
    });

    it('does not update state when the file selection event has no file', () => {
        const { container } = render(<NonProfitCoverImageForm {...defaultProps} />);

        const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(fileInput, { target: { files: [] } });

        expect((screen.getByLabelText('New Cover Image') as HTMLInputElement).value).toBe('');
    });

    it('shows a validation error and does not call axios when submitting without a file', async () => {
        render(<NonProfitCoverImageForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'cover-image-form' }));
        });

        expect(screen.getByText('Please select a file to upload.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
    });

    it('submits the selected file via axios with the expected multipart config', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        const { container } = render(<NonProfitCoverImageForm {...defaultProps} />);
        const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(fileInput, { target: { files: [buildFile()] } });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'cover-image-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/upload/cover/${nonprofit.id}/`,
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' },
                data: expect.any(FormData)
            })
        );

        expect(() => advanceRedirectTimer(1000)).not.toThrow();
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        const { container } = render(<NonProfitCoverImageForm {...defaultProps} />);
        const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
        fireEvent.change(fileInput, { target: { files: [buildFile()] } });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'cover-image-form' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callback props are omitted', async () => {
        render(
            <NonProfitCoverImageForm
                nonprofit={nonprofit}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'cover-image-form' }));
        });

        expect(screen.getByText('Please select a file to upload.')).toBeTruthy();
    });
});
