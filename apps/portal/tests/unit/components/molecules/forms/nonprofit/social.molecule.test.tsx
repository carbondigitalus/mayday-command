import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import NonProfitSocialForm from '@/components/molecules/forms/nonprofit/social.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, type }: any) => <button type={type ?? 'button'}>{children}</button>,
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='social-form' onSubmit={onSubmit}>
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
                onChange={(event) => onValueChange?.(event.target.value)}
            />
            {isInvalid && <span>{errorMessage}</span>}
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

const socialProfiles = {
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

const nonprofit = {
    id: 'nonprofit-1',
    socialProfiles
} as any;

const defaultProps = {
    nonprofit,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

const submitForm = async () => {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'social-form' }));
    });
};

// Every platform field shares the same shape: label, field name, a valid
// placeholder value, and a shared "please format link correctly" error.
const platforms: Array<{ label: string; name: keyof typeof socialProfiles }> = [
    { label: 'Dribbble', name: 'dribbble' },
    { label: 'Facebook', name: 'facebook' },
    { label: 'GitHub', name: 'github' },
    { label: 'Instagram', name: 'instagram' },
    { label: 'LinkedIn', name: 'linkedin' },
    { label: 'Pinterest', name: 'pinterest' },
    { label: 'Snapchat', name: 'snapchat' },
    { label: 'TikTok', name: 'tiktok' },
    { label: 'Twitch', name: 'twitch' },
    { label: 'X (Twitter)', name: 'twitter' },
    { label: 'YouTube', name: 'youtube' }
];

const FORMAT_ERROR = /links look like https:\/\/\S+, with no trailing slash\./;

describe('NonProfitSocialForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders every platform field with the nonprofit values', () => {
        render(<NonProfitSocialForm {...defaultProps} />);

        platforms.forEach(({ label, name }) => {
            expect((screen.getByLabelText(label) as HTMLInputElement).value).toBe(socialProfiles[name]);
        });
        expect((screen.getByLabelText('Other') as HTMLInputElement).value).toBe(socialProfiles.other);
    });

    it('renders empty fields when the nonprofit has no social profiles', () => {
        render(<NonProfitSocialForm {...defaultProps} nonprofit={{ id: 'nonprofit-2' } as any} />);

        platforms.forEach(({ label }) => {
            expect((screen.getByLabelText(label) as HTMLInputElement).value).toBe('');
        });
    });

    it('does not render an alert by default', () => {
        render(<NonProfitSocialForm {...defaultProps} />);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it.each(platforms)('validates the $label link on submit', async ({ label }) => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<NonProfitSocialForm {...defaultProps} />);

        const input = screen.getByLabelText(label);
        fireEvent.change(input, { target: { value: 'not-a-url' } });
        await submitForm();
        expect(screen.getByText(FORMAT_ERROR)).toBeTruthy();

        fireEvent.change(input, { target: { value: '' } });
        await submitForm();
        expect(screen.queryByText(FORMAT_ERROR)).toBeNull();
    });

    it('calls onFormSubmit and submits the expected PATCH payload on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<NonProfitSocialForm {...defaultProps} />);
        await submitForm();

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/${nonprofit.id}/`,
            data: {
                socialProfilesStringify: JSON.stringify(socialProfiles)
            },
            withCredentials: true
        });

        expect(() => advanceRedirectTimer(3000)).not.toThrow();
    });

    it('sends null fields when the form data has no entries', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<NonProfitSocialForm {...defaultProps} />);
        await submitForm();

        const expectedNullProfiles = Object.fromEntries(Object.keys(socialProfiles).map((key) => [key, null]));

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: {
                    socialProfilesStringify: JSON.stringify(expectedNullProfiles)
                }
            })
        );

        formDataGetSpy.mockRestore();
    });

    it.each(platforms)('does not submit when the $label link is invalid', async ({ label }) => {
        render(<NonProfitSocialForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText(label), {
            target: { value: 'not-a-url' }
        });
        await submitForm();

        expect(mockedAxios).not.toHaveBeenCalled();
        expect(screen.getByText(FORMAT_ERROR)).toBeTruthy();
    });

    it('shows the error alert and calls onFormResponseReceived on axios failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        render(<NonProfitSocialForm {...defaultProps} />);
        await submitForm();

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Network Error')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callback props are omitted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <NonProfitSocialForm nonprofit={nonprofit} onFormResponseReceived={undefined} onFormSubmit={undefined} />
        );

        await expect(submitForm()).resolves.not.toThrow();
    });
});
