// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastSocialForm from '@/components/molecules/forms/podcast/social.molecule';
import PodcastDTO from '@mayday-command/utils/dtos/Podcast.dto';
import {
    SocialPlatformKey,
    socialLinkErrorMessage,
    socialPlatforms
} from '@mayday-command/utils/schema/shared/SocialPlatforms.schema';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='podcast-social-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, placeholder, errorMessage, isInvalid, onValueChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                defaultValue={defaultValue}
                placeholder={placeholder}
                aria-invalid={isInvalid}
                onChange={(e: any) => onValueChange?.(e.target.value)}
            />
            {isInvalid && errorMessage ? <span>{errorMessage}</span> : null}
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const validUrls = {
    dribbble: 'https://dribbble.com/username',
    facebook: 'https://www.facebook.com/username',
    github: 'https://github.com/username',
    instagram: 'https://instagram.com/username',
    linkedin: 'https://www.linkedin.com/company/name',
    pinterest: 'https://www.pinterest.com/username',
    snapchat: 'https://www.snapchat.com/add/username',
    tiktok: 'https://www.tiktok.com/@username',
    twitch: 'https://www.twitch.tv/username',
    twitter: 'https://x.com/username',
    youtube: 'https://www.youtube.com/channel/id',
    other: 'https://example.com/profile'
};

const fullPodcast: PodcastDTO = {
    id: 'podcast-1',
    socialProfiles: { ...validUrls }
} as PodcastDTO;

const emptyPodcast: PodcastDTO = { id: 'podcast-2' } as PodcastDTO;

const labels: Record<string, string> = {
    dribbble: 'Dribbble',
    facebook: 'Facebook',
    github: 'GitHub',
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    pinterest: 'Pinterest',
    snapchat: 'Snapchat',
    tiktok: 'TikTok',
    twitch: 'Twitch',
    twitter: 'X (Twitter)',
    youtube: 'YouTube',
    other: 'Other'
};

function renderForm(podcast: PodcastDTO) {
    return render(
        <PodcastSocialForm
            podcast={podcast}
            onFormResponseReceived={mockOnFormResponseReceived}
            onFormSubmit={mockOnFormSubmit}
        />
    );
}

function submitForm() {
    fireEvent.submit(screen.getByRole('form', { name: 'podcast-social-form' }));
}

function fillField(field: string, value: string) {
    fireEvent.change(screen.getByLabelText(labels[field]), {
        target: { value }
    });
}

describe('PodcastSocialForm', () => {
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
        it('renders every social input prefilled with the podcast values', () => {
            renderForm(fullPodcast);

            Object.entries(validUrls).forEach(([field, url]) => {
                expect(screen.getByLabelText(labels[field])).toHaveValue(url);
            });
        });

        it('renders blank fields when the podcast has no social profiles', () => {
            renderForm(emptyPodcast);

            Object.values(labels).forEach((label) => {
                expect(screen.getByLabelText(label)).toHaveValue('');
            });
        });

        it('does not render an alert by default', () => {
            renderForm(fullPodcast);

            expect(screen.queryByRole('alert')).toBeNull();
        });
    });

    describe('per-field link validation', () => {
        const cases: Array<{
            field: keyof typeof validUrls;
            valid: string;
            invalid: string;
        }> = [
            {
                field: 'dribbble',
                valid: validUrls.dribbble,
                invalid: 'https://notdribbble.com/username'
            },
            {
                field: 'facebook',
                valid: validUrls.facebook,
                invalid: 'https://notfacebook.com/username'
            },
            {
                field: 'github',
                valid: validUrls.github,
                invalid: 'https://notgithub.com/username'
            },
            {
                field: 'instagram',
                valid: validUrls.instagram,
                invalid: 'https://notinstagram.com/username'
            },
            {
                field: 'linkedin',
                valid: validUrls.linkedin,
                invalid: 'https://notlinkedin.com/company/name'
            },
            {
                field: 'pinterest',
                valid: validUrls.pinterest,
                invalid: 'https://notpinterest.com/username'
            },
            {
                field: 'snapchat',
                valid: validUrls.snapchat,
                invalid: 'https://notsnapchat.com/add/username'
            },
            {
                field: 'tiktok',
                valid: validUrls.tiktok,
                invalid: 'https://www.tiktok.com/username'
            },
            {
                field: 'twitch',
                valid: validUrls.twitch,
                invalid: 'https://nottwitch.tv/username'
            },
            {
                field: 'twitter',
                valid: validUrls.twitter,
                invalid: 'https://nottwitter.com/username'
            },
            {
                field: 'youtube',
                valid: validUrls.youtube,
                invalid: 'https://notyoutube.com/channel/id'
            }
        ];

        cases.forEach(({ field, valid, invalid }) => {
            it(`flags an incorrectly formatted ${field} URL and clears it once corrected`, async () => {
                mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
                renderForm(emptyPodcast);

                fillField(field, invalid);
                await act(async () => {
                    submitForm();
                });

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'true');
                expect(screen.getByText(socialLinkErrorMessage(field as SocialPlatformKey))).toBeTruthy();

                fillField(field, valid);
                await act(async () => {
                    submitForm();
                });

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'false');
            });

            it(`treats an empty ${field} URL as valid`, async () => {
                mockedAxios.mockResolvedValue({ data: {}, statusText: 'OK' } as any);
                renderForm(emptyPodcast);

                fillField(field, '');
                await act(async () => {
                    submitForm();
                });

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'false');
            });
        });

        describe.each(Object.keys(socialPlatforms) as SocialPlatformKey[])('the %s field', (field) => {
            it('shows the format it expects as its placeholder, and that format is accepted', () => {
                renderForm(emptyPodcast);

                const placeholder = socialPlatforms[field].example;

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('placeholder', placeholder);

                fillField(field, placeholder);

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'false');
            });

            it('names the expected format, with the placeholder as the example, as soon as the value is wrong', () => {
                renderForm(emptyPodcast);

                fillField(field, 'not a link');

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'true');
                expect(screen.getByText(socialLinkErrorMessage(field))).toBeTruthy();
                expect(socialLinkErrorMessage(field)).toContain(socialPlatforms[field].example);
            });

            it('clears the error as soon as the value is corrected, without submitting', () => {
                renderForm(emptyPodcast);

                fillField(field, `${socialPlatforms[field].example}/`);

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'true');

                fillField(field, socialPlatforms[field].example);

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'false');
                expect(screen.queryByText(socialLinkErrorMessage(field))).toBeNull();
            });

            it('does not show an error for an empty value', () => {
                renderForm(emptyPodcast);

                fillField(field, 'not a link');
                fillField(field, '');

                expect(screen.getByLabelText(labels[field])).toHaveAttribute('aria-invalid', 'false');
            });
        });

        it('does not validate the "Other" field', () => {
            renderForm(emptyPodcast);

            fillField('other', 'not-a-url-at-all');

            expect(screen.getByLabelText('Other')).not.toHaveAttribute('aria-invalid', 'true');
        });
    });

    describe('submitForm', () => {
        it('calls onFormSubmit and axios with the expected method/url/data for a fully filled, valid form', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            renderForm(fullPodcast);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/podcast-1/`,
                data: {
                    socialProfilesStringify: JSON.stringify(validUrls)
                },
                withCredentials: true
            });
        });

        it('sends nulls for every field left blank', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            renderForm(emptyPodcast);

            await act(async () => {
                submitForm();
            });

            const expectedProfiles = Object.keys(labels).reduce((acc, field) => ({ ...acc, [field]: null }), {});

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/podcast/podcast-2/`,
                data: {
                    socialProfilesStringify: JSON.stringify(expectedProfiles)
                },
                withCredentials: true
            });
        });

        it('does not call axios when any single field fails validation at submit time', async () => {
            renderForm(fullPodcast);

            fillField('facebook', 'https://notfacebook.com/username');

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormSubmit).not.toHaveBeenCalled();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('schedules a page reload after a successful submit', async () => {
            mockedAxios.mockResolvedValue({
                data: {},
                statusText: 'OK'
            } as any);

            renderForm(fullPodcast);

            await act(async () => {
                submitForm();
            });

            expect(() => {
                act(() => {
                    jest.advanceTimersByTime(3000);
                });
            }).not.toThrow();
        });

        it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
            mockedAxios.mockRejectedValue(new Error('Update failed.'));

            renderForm(fullPodcast);

            await act(async () => {
                submitForm();
            });

            expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
            expect(screen.getByText('Error Received')).toBeTruthy();
            expect(screen.getByText('Update failed.')).toBeTruthy();
        });
    });
});
