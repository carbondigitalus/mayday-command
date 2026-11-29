// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessSocialForm from '@/components/molecules/forms/business/social.molecule';
import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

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
        <form aria-label='business-social-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, placeholder, defaultValue, errorMessage, isInvalid, onValueChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                placeholder={placeholder}
                defaultValue={defaultValue}
                aria-invalid={isInvalid}
                onChange={(event) => onValueChange?.(event.target.value)}
            />
            {isInvalid && errorMessage && <span>{errorMessage}</span>}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const business: BusinessDTO = {
    id: 'business-1',
    socialProfiles: {
        dribbble: 'https://dribbble.com/old',
        facebook: 'https://www.facebook.com/old',
        github: 'https://github.com/old',
        instagram: 'https://instagram.com/old',
        linkedin: 'https://www.linkedin.com/company/old',
        pinterest: 'https://www.pinterest.com/old',
        snapchat: 'https://www.snapchat.com/add/old',
        tiktok: 'https://www.tiktok.com/@old',
        twitch: 'https://www.twitch.tv/old',
        twitter: 'https://x.com/old',
        youtube: 'https://www.youtube.com/channel/old',
        other: 'https://old.example.com'
    }
} as unknown as BusinessDTO;

const defaultProps = {
    business,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'business-social-form' }));
}

const errorMessage = /links look like https:\/\/\S+, with no trailing slash\./;

const fields: Array<{
    label: string;
    formKey: string;
    validValue: string;
    invalidValue: string;
}> = [
    {
        label: 'Dribbble',
        formKey: 'dribbble',
        validValue: 'https://dribbble.com/username',
        invalidValue: 'https://notdribbble.com/username'
    },
    {
        label: 'Facebook',
        formKey: 'facebook',
        validValue: 'https://www.facebook.com/username',
        invalidValue: 'https://notfacebook.com/username'
    },
    {
        label: 'GitHub',
        formKey: 'github',
        validValue: 'https://github.com/username',
        invalidValue: 'https://notgithub.com/username'
    },
    {
        label: 'Instagram',
        formKey: 'instagram',
        validValue: 'https://instagram.com/username',
        invalidValue: 'https://notinstagram.com/username'
    },
    {
        label: 'LinkedIn',
        formKey: 'linkedin',
        validValue: 'https://www.linkedin.com/company/name',
        invalidValue: 'https://notlinkedin.com/company/name'
    },
    {
        label: 'Pinterest',
        formKey: 'pinterest',
        validValue: 'https://www.pinterest.com/username',
        invalidValue: 'https://notpinterest.com/username'
    },
    {
        label: 'Snapchat',
        formKey: 'snapchat',
        validValue: 'https://www.snapchat.com/add/username',
        invalidValue: 'https://notsnapchat.com/add/username'
    },
    {
        label: 'TikTok',
        formKey: 'tiktok',
        validValue: 'https://www.tiktok.com/@username',
        invalidValue: 'https://www.tiktok.com/username'
    },
    {
        label: 'Twitch',
        formKey: 'twitch',
        validValue: 'https://www.twitch.tv/username',
        invalidValue: 'https://nottwitch.tv/username'
    },
    {
        label: 'X (Twitter)',
        formKey: 'twitter',
        validValue: 'https://x.com/username',
        invalidValue: 'https://nottwitter.com/username'
    },
    {
        label: 'YouTube',
        formKey: 'youtube',
        validValue: 'https://www.youtube.com/channel/id',
        invalidValue: 'https://notyoutube.com/channel/id'
    }
];

describe('BusinessSocialForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders all social fields with existing values', () => {
            render(<BusinessSocialForm {...defaultProps} />);

            fields.forEach(({ label }) => {
                expect(screen.getByLabelText(label)).toBeTruthy();
            });
            expect(screen.getByLabelText('Other')).toHaveValue('https://old.example.com');
        });

        it('renders blank fields when the business has no social profiles', () => {
            const emptyBusiness: BusinessDTO = {
                id: 'business-2'
            } as BusinessDTO;

            render(<BusinessSocialForm {...defaultProps} business={emptyBusiness} />);

            expect(screen.getByLabelText('Dribbble')).toHaveValue('');
        });

        it('does not render an alert by default', () => {
            render(<BusinessSocialForm {...defaultProps} />);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('schema validation: per-platform links', () => {
        it.each(fields)(
            'marks $label as invalid on submit, then clears the error once corrected and resubmitted',
            async ({ label, invalidValue, validValue }) => {
                mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
                render(<BusinessSocialForm {...defaultProps} />);

                fireEvent.change(screen.getByLabelText(label), {
                    target: { value: invalidValue }
                });

                await act(async () => {
                    submitForm();
                });

                expect(screen.getByLabelText(label)).toHaveAttribute('aria-invalid', 'true');

                fireEvent.change(screen.getByLabelText(label), {
                    target: { value: validValue }
                });

                await act(async () => {
                    submitForm();
                });

                expect(screen.getByLabelText(label)).toHaveAttribute('aria-invalid', 'false');
                expect(screen.queryByText(errorMessage)).toBeNull();
            }
        );

        it.each(fields)(
            'shows the shared error message under $label while invalid',
            async ({ label, invalidValue }) => {
                render(<BusinessSocialForm {...defaultProps} />);

                fireEvent.change(screen.getByLabelText(label), {
                    target: { value: invalidValue }
                });

                await act(async () => {
                    submitForm();
                });

                expect(screen.getByText(errorMessage)).toBeTruthy();
            }
        );

        it.each(fields)('treats an empty $label value as valid', async ({ label, invalidValue }) => {
            mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
            render(<BusinessSocialForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText(label), {
                target: { value: invalidValue }
            });
            fireEvent.change(screen.getByLabelText(label), {
                target: { value: '' }
            });

            await act(async () => {
                submitForm();
            });

            expect(screen.getByLabelText(label)).toHaveAttribute('aria-invalid', 'false');
        });
    });

    describe('submitForm', () => {
        it('does not call axios when a field is invalid', async () => {
            render(<BusinessSocialForm {...defaultProps} />);

            fireEvent.change(screen.getByLabelText('Facebook'), {
                target: { value: 'not-a-valid-facebook-url' }
            });

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).not.toHaveBeenCalled();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('calls axios with the assembled social profiles on a valid submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessSocialForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-1/`,
                data: {
                    socialProfilesStringify: JSON.stringify({
                        dribbble: 'https://dribbble.com/old',
                        facebook: 'https://www.facebook.com/old',
                        github: 'https://github.com/old',
                        instagram: 'https://instagram.com/old',
                        linkedin: 'https://www.linkedin.com/company/old',
                        pinterest: 'https://www.pinterest.com/old',
                        snapchat: 'https://www.snapchat.com/add/old',
                        tiktok: 'https://www.tiktok.com/@old',
                        twitch: 'https://www.twitch.tv/old',
                        twitter: 'https://x.com/old',
                        youtube: 'https://www.youtube.com/channel/old',
                        other: 'https://old.example.com'
                    })
                },
                withCredentials: true
            });
            expect(screen.queryByRole('alert')).toBeNull();
        });

        it('sends null for every blank field', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            const emptyBusiness: BusinessDTO = {
                id: 'business-2'
            } as BusinessDTO;

            render(<BusinessSocialForm {...defaultProps} business={emptyBusiness} />);

            await act(async () => {
                submitForm();
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/business/business-2/`,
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
                },
                withCredentials: true
            });
        });

        it('schedules a page reload after a successful update', async () => {
            jest.useFakeTimers();
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            render(<BusinessSocialForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            // The real navigation is not implemented in jsdom, so this only
            // verifies the timer callback runs without throwing and that no
            // error state was introduced.
            act(() => {
                jest.advanceTimersByTime(3000);
            });

            expect(screen.queryByRole('alert')).toBeNull();

            jest.useRealTimers();
        });

        it('shows the error alert and calls onFormResponseReceived on failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Update failed.'));

            render(<BusinessSocialForm {...defaultProps} />);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
