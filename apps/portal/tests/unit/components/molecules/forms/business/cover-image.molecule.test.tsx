// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessCoverImageForm from '@/components/molecules/forms/business/cover-image.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('components/atoms/FileImportIcon', () => {
    return function MockFileImportIcon() {
        return <div data-testid='file-import-icon' />;
    };
});

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, isDisabled, type, ...props }: any) => {
        // `isLoading` is a HeroUI-only prop; keep it off the native <button>
        const domProps = { ...props };
        delete domProps.isLoading;

        return (
            <button type={type ?? 'button'} onClick={onPress} disabled={isDisabled} {...domProps}>
                {children}
            </button>
        );
    },
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='business-cover-image-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ placeholder, value, onClick, readOnly, endContent }: any) => (
        <div>
            <input placeholder={placeholder} value={value} readOnly={readOnly} onClick={onClick} />
            {endContent}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const business: BusinessDTO = { id: 'business-1' } as BusinessDTO;

const defaultProps = {
    business,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function selectFile(file: File) {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
}

describe('BusinessCoverImageForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the file input placeholder and disabled submit button', () => {
            render(<BusinessCoverImageForm {...defaultProps} />);

            expect(screen.getByPlaceholderText('Click to select an image file')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Update Business' })).toBeDisabled();
        });

        it('does not render an alert by default', () => {
            render(<BusinessCoverImageForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('openFileUploadDialogue', () => {
        it('clicks the hidden file input when the visible input is clicked', () => {
            render(<BusinessCoverImageForm {...defaultProps} />);

            const hiddenInput = document.querySelector('input[type="file"]') as HTMLInputElement;
            const clickSpy = jest.spyOn(hiddenInput, 'click');

            fireEvent.click(screen.getByPlaceholderText('Click to select an image file'));

            expect(clickSpy).toHaveBeenCalled();
        });
    });

    describe('handleFileSelect', () => {
        it('updates the visible field with the selected file name and enables submit', () => {
            render(<BusinessCoverImageForm {...defaultProps} />);

            const file = new File(['content'], 'cover.png', {
                type: 'image/png'
            });
            selectFile(file);

            expect(screen.getByPlaceholderText('Click to select an image file')).toHaveValue('cover.png');
            expect(screen.getByRole('button', { name: 'Update Business' })).not.toBeDisabled();
        });
    });

    describe('submitForm', () => {
        it('shows an error and does not call axios when no file is selected', async () => {
            render(<BusinessCoverImageForm {...defaultProps} />);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'business-cover-image-form'
                    })
                );
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(screen.getByText('Please select a file to upload.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('calls axios with a multipart FormData payload when a file is selected', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessCoverImageForm {...defaultProps} />);

            const file = new File(['content'], 'cover.png', {
                type: 'image/png'
            });
            selectFile(file);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'business-cover-image-form'
                    })
                );
            });

            expect(mockedAxios).toHaveBeenCalledTimes(1);
            const callArgs = mockedAxios.mock.calls[0][0];
            expect(callArgs.method).toBe('post');
            expect(callArgs.url).toBe(`${process.env.NEXT_PUBLIC_API_URL}/business/upload/cover/business-1/`);
            expect(callArgs.withCredentials).toBe(true);
            expect(callArgs.headers).toEqual({
                'Content-Type': 'multipart/form-data'
            });
            expect(callArgs.data).toBeInstanceOf(FormData);
            expect(callArgs.data.get('file')).toBe(file);
        });

        it('schedules a page reload after a successful upload', async () => {
            jest.useFakeTimers();

            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessCoverImageForm {...defaultProps} />);

            selectFile(new File(['content'], 'cover.png', { type: 'image/png' }));

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'business-cover-image-form'
                    })
                );
            });

            // The real navigation is not implemented in jsdom, so this only
            // verifies the timer callback runs without throwing and that no
            // error state was introduced.
            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(screen.queryByRole('alert')).toBeNull();

            jest.useRealTimers();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Upload failed.'));

            render(<BusinessCoverImageForm {...defaultProps} />);

            selectFile(new File(['content'], 'cover.png', { type: 'image/png' }));

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'business-cover-image-form'
                    })
                );
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Upload failed.')).toBeTruthy();
        });
    });
});
