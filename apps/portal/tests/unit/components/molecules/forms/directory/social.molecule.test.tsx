import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectorySocialForm from '@/components/molecules/forms/directory/social.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, type = 'button', ...props }: any) => (
        <button type={type} onClick={onPress} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='directory-social-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, defaultValue, errorMessage, onValueChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                defaultValue={defaultValue}
                onChange={(e) => onValueChange?.(e.target.value)}
            />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const directory = {
    id: 'dir-1',
    socialProfiles: {
        dribbble: 'https://dribbble.com/user',
        facebook: 'https://www.facebook.com/user',
        github: 'https://github.com/user',
        instagram: 'https://instagram.com/user',
        linkedin: 'https://www.linkedin.com/company/user',
        pinterest: 'https://www.pinterest.com/user',
        snapchat: 'https://www.snapchat.com/add/user',
        tiktok: 'https://www.tiktok.com/@user',
        twitch: 'https://www.twitch.tv/user',
        twitter: 'https://x.com/user',
        youtube: 'https://www.youtube.com/channel/id',
        other: 'https://example.com/other'
    }
};

const defaultProps = {
    directory: directory as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const platforms: Array<{
    field: string;
    label: string;
    valid: string;
    invalid: string;
}> = [
    {
        field: 'dribbble',
        label: 'Dribbble',
        valid: 'https://dribbble.com/newuser',
        invalid: 'https://notdribbble.com/newuser'
    },
    {
        field: 'facebook',
        label: 'Facebook',
        valid: 'https://www.facebook.com/newuser',
        invalid: 'https://notfacebook.com/newuser'
    },
    {
        field: 'github',
        label: 'GitHub',
        valid: 'https://github.com/newuser',
        invalid: 'https://notgithub.com/newuser'
    },
    {
        field: 'instagram',
        label: 'Instagram',
        valid: 'https://instagram.com/newuser',
        invalid: 'https://notinstagram.com/newuser'
    },
    {
        field: 'linkedin',
        label: 'LinkedIn',
        valid: 'https://www.linkedin.com/company/newuser',
        invalid: 'https://notlinkedin.com/company/newuser'
    },
    {
        field: 'pinterest',
        label: 'Pinterest',
        valid: 'https://www.pinterest.com/newuser',
        invalid: 'https://notpinterest.com/newuser'
    },
    {
        field: 'snapchat',
        label: 'Snapchat',
        valid: 'https://www.snapchat.com/add/newuser',
        invalid: 'https://notsnapchat.com/add/newuser'
    },
    {
        field: 'tiktok',
        label: 'TikTok',
        valid: 'https://www.tiktok.com/@newuser',
        invalid: 'https://www.tiktok.com/newuser'
    },
    {
        field: 'twitch',
        label: 'Twitch',
        valid: 'https://www.twitch.tv/newuser',
        invalid: 'https://nottwitch.com/newuser'
    },
    {
        field: 'twitter',
        label: 'X (Twitter)',
        valid: 'https://x.com/newuser',
        invalid: 'https://nottwitter.com/newuser'
    },
    {
        field: 'youtube',
        label: 'YouTube',
        valid: 'https://www.youtube.com/channel/newid',
        invalid: 'https://notyoutube.com/channel/newid'
    }
];

const errorText = /links look like https:\/\/\S+, with no trailing slash\./;

describe('DirectorySocialForm', () => {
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

    it('renders every field with existing directory values', () => {
        render(<DirectorySocialForm {...defaultProps} />);

        platforms.forEach(({ field, label }) => {
            expect(screen.getByLabelText(label)).toHaveValue((directory.socialProfiles as any)[field]);
        });
        expect(screen.getByLabelText('Other')).toHaveValue(directory.socialProfiles.other);
    });

    it('does not render an alert by default', () => {
        render(<DirectorySocialForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    describe.each(platforms)('$label link validation', ({ label, valid, invalid }) => {
        it('treats an empty value as valid', async () => {
            mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
            render(<DirectorySocialForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText(label), {
                target: { value: 'placeholder' }
            });
            fireEvent.change(screen.getByLabelText(label), {
                target: { value: '' }
            });

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
            });

            expect(screen.queryByText(errorText)).toBeNull();
        });

        it('accepts a correctly formatted link', async () => {
            mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
            render(<DirectorySocialForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText(label), {
                target: { value: valid }
            });

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
            });

            expect(screen.queryByText(errorText)).toBeNull();
        });

        it('rejects an incorrectly formatted link on submit', async () => {
            render(<DirectorySocialForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText(label), {
                target: { value: invalid }
            });

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
            });

            expect(screen.getByText(errorText)).toBeTruthy();
        });

        it('does not submit when this link is invalid', async () => {
            render(<DirectorySocialForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText(label), {
                target: { value: invalid }
            });

            await act(async () => {
                fireEvent.submit(
                    screen.getByRole('form', {
                        name: 'directory-social-form'
                    })
                );
            });

            expect(mockedAxios).not.toHaveBeenCalled();
        });
    });

    it('calls onFormSubmit and submits all updated profiles on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectorySocialForm {...defaultProps} />);

        const updatedValues: Record<string, string> = {};
        platforms.forEach(({ field, label, valid }) => {
            updatedValues[field] = valid;
            fireEvent.change(screen.getByLabelText(label), {
                target: { value: valid }
            });
        });
        fireEvent.change(screen.getByLabelText('Other'), {
            target: { value: 'https://example.com/updated-other' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
        });

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/${directory.id}/`,
            data: {
                socialProfilesStringify: JSON.stringify({
                    dribbble: updatedValues.dribbble,
                    facebook: updatedValues.facebook,
                    github: updatedValues.github,
                    instagram: updatedValues.instagram,
                    linkedin: updatedValues.linkedin,
                    pinterest: updatedValues.pinterest,
                    snapchat: updatedValues.snapchat,
                    tiktok: updatedValues.tiktok,
                    twitch: updatedValues.twitch,
                    twitter: updatedValues.twitter,
                    youtube: updatedValues.youtube,
                    other: 'https://example.com/updated-other'
                })
            },
            withCredentials: true
        });
        expect(screen.queryByRole('alert')).toBeNull();

        await act(async () => {
            jest.advanceTimersByTime(3000);
        });
    });

    it('submits null for every field when the form is entirely empty', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectorySocialForm {...defaultProps} directory={{ id: 'dir-2' } as any} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: {
                    socialProfilesStringify: JSON.stringify({
                        dribbble: null,
                        facebook: null,
                        github: null,
                        instagram: null,
                        linkedin: null,
                        pinterest: null,
                        snapchat: null,
                        tiktok: null,
                        twitch: null,
                        twitter: null,
                        youtube: null,
                        other: null
                    })
                }
            })
        );
    });

    it('falls back to empty strings when the form fields are absent', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<DirectorySocialForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
        });

        expect(mockedAxios).toHaveBeenCalled();

        formDataGetSpy.mockRestore();
    });

    it('does not call onFormResponseReceived or onFormSubmit when the callbacks are absent', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <DirectorySocialForm
                directory={{ id: 'dir-2' } as any}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
        });

        expect(mockedAxios).toHaveBeenCalled();
    });

    it('shows an error alert and calls onFormResponseReceived on failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Update failed'));

        render(<DirectorySocialForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-social-form' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Update failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });
});
