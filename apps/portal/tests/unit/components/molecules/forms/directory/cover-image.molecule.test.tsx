import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectoryCoverImageForm from '@/components/molecules/forms/directory/cover-image.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isDisabled, ...props }: any) => (
        <button disabled={isDisabled} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='directory-cover-image-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, value, onClick, endContent }: any) => (
        <div>
            <label htmlFor='cover-image-input'>{label}</label>
            <input id='cover-image-input' readOnly value={value} onClick={onClick} onChange={() => {}} />
            {endContent}
        </div>
    )
}));

jest.mock('components/atoms/FileImportIcon', () => {
    return function MockFileImportIcon() {
        return <div data-testid='file-import-icon' />;
    };
});

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const directory = { id: 'dir-1' };

const defaultProps = {
    directory: directory as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function selectFile(container: HTMLElement, file: File) {
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(fileInput, 'files', { value: [file] });
    fireEvent.change(fileInput);
}

describe('DirectoryCoverImageForm', () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.useRealTimers();
        consoleErrorSpy.mockRestore();
    });

    it('renders the file input and a disabled submit button initially', () => {
        render(<DirectoryCoverImageForm {...defaultProps} />);

        expect(screen.getByLabelText('New Cover Image')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Update Directory' })).toBeDisabled();
    });

    it('opens the file dialogue when the input is clicked', () => {
        const { container } = render(<DirectoryCoverImageForm {...defaultProps} />);

        const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
        const clickSpy = jest.spyOn(fileInput, 'click');

        fireEvent.click(screen.getByLabelText('New Cover Image'));

        expect(clickSpy).toHaveBeenCalled();
    });

    it('updates the file name and enables submit when a file is selected', () => {
        const { container } = render(<DirectoryCoverImageForm {...defaultProps} />);

        const file = new File(['content'], 'cover.png', {
            type: 'image/png'
        });
        selectFile(container, file);

        expect(screen.getByLabelText('New Cover Image')).toHaveValue('cover.png');
        expect(screen.getByRole('button', { name: 'Update Directory' })).not.toBeDisabled();
    });

    it('does not update state when the file selection event has no file', () => {
        const { container } = render(<DirectoryCoverImageForm {...defaultProps} />);

        const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
        Object.defineProperty(fileInput, 'files', { value: [] });
        fireEvent.change(fileInput);

        expect(screen.getByLabelText('New Cover Image')).toHaveValue('');
    });

    it('shows a validation error when submitting without a file', async () => {
        render(<DirectoryCoverImageForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(
                screen.getByRole('form', {
                    name: 'directory-cover-image-form'
                })
            );
        });

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(screen.getByText('Please select a file to upload.')).toBeTruthy();
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('submits the file via axios and succeeds', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        const { container } = render(<DirectoryCoverImageForm {...defaultProps} />);

        const file = new File(['content'], 'cover.png', {
            type: 'image/png'
        });
        selectFile(container, file);

        await act(async () => {
            fireEvent.submit(
                screen.getByRole('form', {
                    name: 'directory-cover-image-form'
                })
            );
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/directory/upload/cover/${directory.id}/`,
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' }
            })
        );
        const callArg = mockedAxios.mock.calls[0][0];
        expect(callArg.data).toBeInstanceOf(FormData);
        expect(callArg.data.get('file')).toBe(file);
        expect(screen.queryByRole('alert')).toBeNull();

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });
    });

    it('shows an error alert and calls onFormResponseReceived on failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Upload failed'));

        const { container } = render(<DirectoryCoverImageForm {...defaultProps} />);

        const file = new File(['content'], 'cover.png', {
            type: 'image/png'
        });
        selectFile(container, file);

        await act(async () => {
            fireEvent.submit(
                screen.getByRole('form', {
                    name: 'directory-cover-image-form'
                })
            );
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Upload failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
