// NPM Modules
import { Alert } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Shared Modules
import TicketTagDTO from '@mayday-command/utils/dtos/TicketTag.dto';

// Custom Modules
import TicketTagDetailsForm from 'components/molecules/forms/ticket-tag/details.molecule';
import { AdminTemplate } from 'components/templates';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The router, for the ticket tag ID in the URL. */
interface PageProps {
    router: NextRouter;
}

/** The ticket tag, and the request's loading and error state. */
interface PageState {
    errorMessage: string;
    isLoading: boolean;
    ticketTag: TicketTagDTO | null;
}

/** Platform admins' page for editing or deleting one ticket tag. */
class AdminTicketTagPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = { errorMessage: '', isLoading: true, ticketTag: null };
    }

    componentDidMount(): void {
        void this.onLoadTicketTag();
    }

    /** On a hard load Next fills in `router.query.id` only after hydration, once the component has mounted. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            void this.onLoadTicketTag();
        }
    }

    private async onLoadTicketTag() {
        if (!this.ticketTagID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket-tag/${this.ticketTagID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isLoading: false, ticketTag: res.data.data });
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    private get ticketTagID(): string {
        return String(this.props.router.query.id ?? '');
    }

    render() {
        const { errorMessage, isLoading, ticketTag } = this.state;

        return (
            <AdminTemplate documentTitle='Ticket Tag Details | Admin' pageTitle='Ticket Tag Administration'>
                <div className='page-content'>
                    {errorMessage && (
                        <Alert
                            aria-live='assertive'
                            className='mb-4'
                            color='danger'
                            description={errorMessage}
                            role='alert'
                            title='Error Received'
                            variant='faded'
                        />
                    )}

                    {isLoading && <p>Loading ticket tag...</p>}

                    {ticketTag && (
                        <>
                            <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                                {ticketTag.label}
                            </h1>
                            <div className='max-w-2xl w-full'>
                                <TicketTagDetailsForm
                                    key={ticketTag.id}
                                    onSaved={(saved) => this.setState({ ticketTag: { ...ticketTag, ...saved } })}
                                    ticketTag={ticketTag}
                                />
                            </div>
                        </>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}

export default withRouter(AdminTicketTagPage);
