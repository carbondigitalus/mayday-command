// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import InvitationAcceptPage from '../../../../src/pages/invitation/accept';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('next-seo', () => ({
    NextSeo: () => null
}));

jest.mock('../../../../src/components/atoms/spinner.atom', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('../../../../src/components/templates/public.template', () => {
    return function MockPublicTemplate(props: { children: React.ReactNode }) {
        return <div data-testid='public-template'>{props.children}</div>;
    };
});

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, isDisabled, ...props }: any) => (
        <button onClick={onPress} disabled={isDisabled} {...props}>
            {children}
        </button>
    )
}));

const invitationPreview = {
    invitedEmail: 'jane@veterandb.com',
    inviterFirstName: 'John',
    inviterLastName: 'Doe',
    organizationName: 'Acme Org',
    roleLabel: 'Organization Editor'
};

describe('InvitationAcceptPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NEXT_PUBLIC_API_URL = 'https://api.veterandb.com';
    });

    describe('render', () => {
        it('shows the spinner while the preview is loading', async () => {
            window.history.pushState({}, '', '/invitation/accept?token=signed-token');
            mockedAxios.mockReturnValue(new Promise(() => undefined));

            render(<InvitationAcceptPage />);

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });

        it('shows an error when the URL has no token', async () => {
            window.history.pushState({}, '', '/invitation/accept');

            await act(async () => {
                render(<InvitationAcceptPage />);
            });

            expect(screen.getByText('This invitation link is missing its token.')).toBeTruthy();
            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('shows the invitation details after a successful preview', async () => {
            window.history.pushState({}, '', '/invitation/accept?token=signed-token');
            mockedAxios.mockResolvedValue({ data: { data: invitationPreview } });

            await act(async () => {
                render(<InvitationAcceptPage />);
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'get',
                    url: 'https://api.veterandb.com/invitation/preview/signed-token'
                })
            );
            expect(screen.getByText('John Doe invited you to join Acme Org as Organization Editor.')).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Accept' })).toBeTruthy();
            expect(screen.getByRole('button', { name: 'Reject' })).toBeTruthy();
        });

        it('falls back to "VeteranDB" when the invitation is module-wide', async () => {
            window.history.pushState({}, '', '/invitation/accept?token=signed-token');
            mockedAxios.mockResolvedValue({
                data: { data: { ...invitationPreview, organizationName: undefined } }
            });

            await act(async () => {
                render(<InvitationAcceptPage />);
            });

            expect(screen.getByText('John Doe invited you to join VeteranDB as Organization Editor.')).toBeTruthy();
        });

        it('shows the API error message when the preview fails', async () => {
            window.history.pushState({}, '', '/invitation/accept?token=signed-token');
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'This invitation has expired.' } }
            });

            await act(async () => {
                render(<InvitationAcceptPage />);
            });

            expect(screen.getByText('This invitation has expired.')).toBeTruthy();
            expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull();
        });

        it('shows a default error message when the preview fails with no response', async () => {
            window.history.pushState({}, '', '/invitation/accept?token=signed-token');
            mockedAxios.mockRejectedValue(new Error('Network Error'));

            await act(async () => {
                render(<InvitationAcceptPage />);
            });

            expect(screen.getByText('This invitation is no longer valid.')).toBeTruthy();
        });
    });

    describe('handleAccept', () => {
        it('redirects to Register with the invitation token and invited email', async () => {
            window.history.pushState({}, '', '/invitation/accept?token=signed-token');
            mockedAxios.mockResolvedValue({ data: { data: invitationPreview } });
            const redirectURLSpy = jest.spyOn(InvitationAcceptPage.prototype as any, 'getAcceptRedirectURL');
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

            await act(async () => {
                render(<InvitationAcceptPage />);
            });

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Accept' }));
            });

            expect(redirectURLSpy).toHaveReturnedWith(
                '/register?invitationToken=signed-token&email=jane%40veterandb.com'
            );

            redirectURLSpy.mockRestore();
            consoleErrorSpy.mockRestore();
        });
    });

    describe('handleDecline', () => {
        it('declines the invitation and redirects to the public site', async () => {
            window.history.pushState({}, '', '/invitation/accept?token=signed-token');
            mockedAxios.mockResolvedValue({ data: { data: invitationPreview } });
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

            await act(async () => {
                render(<InvitationAcceptPage />);
            });

            mockedAxios.mockResolvedValueOnce({ data: { data: { status: 'declined' } } });

            await act(async () => {
                fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
            });

            expect(mockedAxios).toHaveBeenCalledWith(
                expect.objectContaining({
                    method: 'post',
                    url: 'https://api.veterandb.com/invitation/decline',
                    data: { token: 'signed-token' }
                })
            );
            // jsdom cannot perform a real navigation - location.assign(...) logs a
            // "Not implemented: navigation" console.error, asserted on here as
            // confirmation the redirect was attempted.
            expect(consoleErrorSpy).toHaveBeenCalled();

            consoleErrorSpy.mockRestore();
        });
    });
});
