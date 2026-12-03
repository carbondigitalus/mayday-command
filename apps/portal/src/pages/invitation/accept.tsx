// NPM Modules
import { Alert, Button } from '@heroui/react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PublicTemplate from 'components/templates/public.template';
import Spinner from 'components/atoms/spinner.atom';
import InvitationPreviewDTO from 'utils/dtos/invitation-preview.interface';

interface PageState {
    errorMessage: string;
    invitation: InvitationPreviewDTO | null;
    isProcessing: boolean;
    showSpinner: boolean;
    token: string;
}

/**
 * The invitation-accept page (sso.veterandb.com/invitation/accept).
 *
 * Shows who sent the invite and what it grants, then lets the invitee
 * accept or decline it. Accepting hands off to Register (carrying the
 * token through the URL) rather than granting access directly here,
 * since the invitee may not have an account or a session yet — the
 * actual grant happens once Login confirms a session exists.
 */
export default class InvitationAcceptPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            errorMessage: '',
            invitation: null,
            isProcessing: false,
            showSpinner: true,
            token: ''
        };

        this.handleAccept = this.handleAccept.bind(this);
        this.handleDecline = this.handleDecline.bind(this);
    }

    componentDidMount() {
        if (typeof window === 'undefined') {
            return;
        }

        const token = new URLSearchParams(window.location.search).get('token') ?? '';
        this.setState({ token }, () => {
            this.onLoadInvitationPreview();
        });
    }

    /**
     * Fetches the public-safe invitation details for `token` so they can be
     * shown to the invitee before they decide to accept or decline.
     */
    private async onLoadInvitationPreview() {
        if (!this.state.token) {
            this.setState({
                errorMessage: 'This invitation link is missing its token.',
                showSpinner: false
            });
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/preview/${this.state.token}`
        })
            .then((res) => {
                this.setState({ invitation: res.data.data, showSpinner: false });
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'This invitation is no longer valid.',
                    showSpinner: false
                });
            });
    }

    /**
     * Where to send the invitee to continue registering, with the invitation
     * token (and the invited email, to prefill and lock that field) retained
     * in the URL.
     */
    private getAcceptRedirectURL(): string {
        const params = new URLSearchParams({ invitationToken: this.state.token });
        if (this.state.invitation?.invitedEmail) {
            params.set('email', this.state.invitation.invitedEmail);
        }
        return `/register?${params.toString()}`;
    }

    private handleAccept() {
        window.location.assign(this.getAcceptRedirectURL());
    }

    /**
     * Declines the invitation, then returns the invitee to the public site.
     */
    private handleDecline() {
        this.setState({ isProcessing: true });

        axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/invitation/decline`,
            data: { token: this.state.token }
        }).finally(() => {
            window.location.assign('https://veterandb.com');
        });
    }

    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: 'Accept Invitation | Veteran Database',
                        canonical: 'https://sso.veterandb.com/invitation/accept',
                        openGraph: { url: 'https://sso.veterandb.com/invitation/accept' }
                    })}
                </Head>
                <PublicTemplate>
                    <Spinner showSpinner={this.state.showSpinner} />
                    {!this.state.showSpinner && this.state.errorMessage && (
                        <Alert
                            color='danger'
                            variant='faded'
                            title='Invitation Unavailable'
                            description={this.state.errorMessage}
                            role='alert'
                            aria-live='assertive'
                        />
                    )}
                    {!this.state.showSpinner && this.state.invitation && (
                        <div className='px-1 text-center sm:px-5'>
                            <h1 className='font-black font-quatro leading-none mb-3 text-3xl text-sandLight uppercase sm:text-5xl'>
                                You&apos;re Invited
                            </h1>
                            <p className='mb-6 text-sandLight'>
                                {this.state.invitation.inviterFirstName} {this.state.invitation.inviterLastName} invited
                                you to join {this.state.invitation.organizationName ?? 'VeteranDB'} as{' '}
                                {this.state.invitation.roleLabel}.
                            </p>
                            <div className='flex flex-col gap-4 justify-center sm:flex-row'>
                                <Button
                                    className='bg-sandLight font-bold p-6 text-greenDarkest text-lg uppercase w-full sm:w-auto'
                                    isDisabled={this.state.isProcessing}
                                    onPress={this.handleAccept}
                                >
                                    Accept
                                </Button>
                                <Button
                                    className='border-sandLight text-sandLight p-6 text-lg uppercase w-full sm:w-auto'
                                    isDisabled={this.state.isProcessing}
                                    variant='bordered'
                                    onPress={this.handleDecline}
                                >
                                    Reject
                                </Button>
                            </div>
                        </div>
                    )}
                </PublicTemplate>
            </>
        );
    }
}
