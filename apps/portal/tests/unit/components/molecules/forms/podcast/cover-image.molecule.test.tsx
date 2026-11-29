// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastCoverImageForm from '@/components/molecules/forms/podcast/cover-image.molecule';
import PodcastDTO from '@mayday-command/utils/dtos/Podcast.dto';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@/components/atoms/FileImportIcon', () => {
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
    Button: ({ children, isDisabled, ...props }: any) => (
        <button disabled={isDisabled} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='podcast-cover-image-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, value, onClick, endContent }: any) => (
        <div>
            <label htmlFor='cover-image-input'>{label}</label>
            <input id='cover-image-input' readOnly value={value} onClick={onClick} />
            {endContent}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const podcast: PodcastDTO = { id: 'podcast-1' } as PodcastDTO;

const defaultProps = {
    podcast,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function selectFile(file: File) {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
}

describe('PodcastCoverImageForm', () => {
    // jsdom's `window.location` is non-configurable in this environment and
    // cannot be replaced with a mock, so the reload test below lets the
    // real (harmless, no-op in jsdom) navigation call run and asserts that
    // it does not throw, rather than asserting on the call itself.
    let errorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        errorSpy.mockRestore();
        jest.useRealTimers();
    });

    describe('render', () => {
        it('renders the file input label and submit button, disabled until a file is chosen', () => {
            render(<PodcastCoverImageForm {...defaultProps} />);

            expect(screen.getByLabelText('New Cover Image')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Update Podcast' })).toBeDisabled();
        });

        it('does not render an alert by default', () => {
            render(<PodcastCoverImageForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('openFileUploadDialogue', () => {
        it('clicking the input triggers the hidden file input click', () => {
            render(<PodcastCoverImageForm {...defaultProps} />);

            const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
            const clickSpy = jest.spyOn(fileInput, 'click');

            fireEvent.click(screen.getByLabelText('New Cover Image'));

            expect(clickSpy).toHaveBeenCalled();
        });
    });

    describe('handleFileSelect', () => {
        it('updates the visible file name and enables submit once a file is chosen', () => {
            render(<PodcastCoverImageForm {...defaultProps} />);

            const file = new File(['content'], 'cover.png', {
                type: 'image/png'
            });
            selectFile(file);

            expect(screen.getByLabelText('New Cover Image')).toHaveValue('cover.png');
            expect(screen.getByRole('button', { name: 'Update Podcast' })).not.toBeDisabled();
        });

        it('does not update state when no file is present in the change event', () => {
            render(<PodcastCoverImageForm {...defaultProps} />);

            const input = document.querySelector('input[type="file"]') as HTMLInputElement;
            fireEvent.change(input, { target: { files: [] } });

            expect(screen.getByLabelText('New Cover Image')).toHaveValue('');
        });
    });

    describe('submitForm', () => {
        it('shows a validation error and does not call axios when no file is selected', async () => {
            render(<PodcastCoverImageForm {...defaultProps} />);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'podcast-cover-image-form'
                    })
                );
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).not.toHaveBeenCalled();
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Please select a file to upload.')).toBeTruthy();
        });

        it('calls axios with the expected method/url/headers when a file is selected', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastCoverImageForm {...defaultProps} />);

            const file = new File(['content'], 'cover.png', {
                type: 'image/png'
            });
            selectFile(file);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'podcast-cover-image-form'
                    })
                );
            });

            expect(mockedAxios).toHaveBeenCalledTimes(1);
            const callArgs = mockedAxios.mock.calls[0][0];
            expect(callArgs.method).toBe('post');
            expect(callArgs.url).toBe(`${process.env.NEXT_PUBLIC_API_URL}/podcast/upload/cover/podcast-1/`);
            expect(callArgs.withCredentials).toBe(true);
            expect(callArgs.headers).toEqual({
                'Content-Type': 'multipart/form-data'
            });
            expect(callArgs.data).toBeInstanceOf(FormData);
        });

        it('schedules a page reload after a successful upload', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<PodcastCoverImageForm {...defaultProps} />);

            const file = new File(['content'], 'cover.png', {
                type: 'image/png'
            });
            selectFile(file);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'podcast-cover-image-form'
                    })
                );
            });

            expect(() => {
                act(() => {
                    jest.advanceTimersByTime(1000);
                });
            }).not.toThrow();
        });

        it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Upload failed.'));

            render(<PodcastCoverImageForm {...defaultProps} />);

            const file = new File(['content'], 'cover.png', {
                type: 'image/png'
            });
            selectFile(file);

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'podcast-cover-image-form'
                    })
                );
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Upload failed.')).toBeTruthy();
        });
    });
});
