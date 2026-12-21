// NPM Modules
import { Alert, Link, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import TicketTagDTO from '@mayday-command/utils/dtos/TicketTag.dto';

// Custom Modules
import { AdminTemplate } from 'components/templates';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The ticket tags, and the request's loading and error state. */
interface PageState {
    errorMessage: string;
    isLoading: boolean;
    ticketTags: TicketTagDTO[];
}

/** Platform admins' list of every ticket tag. */
export default class AdminTicketTagsPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = { errorMessage: '', isLoading: true, ticketTags: [] };
    }

    componentDidMount(): void {
        void this.onLoadTicketTags();
    }

    private async onLoadTicketTags() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket-tag`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isLoading: false, ticketTags: res.data.data });
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, isLoading, ticketTags } = this.state;

        return (
            <AdminTemplate documentTitle='Ticket Tags | Admin' pageTitle='Ticket Tag Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Ticket Tags
                    </h1>

                    <div className='flex justify-end mb-4'>
                        <Link
                            className='bg-safetyYellow font-bold px-4 py-2 rounded-lg text-black uppercase'
                            href='/admin/ticket-tags/create'
                        >
                            Create Ticket Tag
                        </Link>
                    </div>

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

                    {isLoading && <p>Loading ticket tags...</p>}

                    {!isLoading && !errorMessage && ticketTags.length === 0 && <p>There are no ticket tags yet.</p>}

                    {!isLoading && ticketTags.length > 0 && (
                        <Table
                            aria-label='Ticket Tags'
                            classNames={{ th: 'bg-black font-bold text-safetyYellow text-sm' }}
                        >
                            <TableHeader>
                                <TableColumn>Label</TableColumn>
                                <TableColumn>Slug</TableColumn>
                                <TableColumn>Tickets</TableColumn>
                                <TableColumn>Last updated</TableColumn>
                            </TableHeader>
                            <TableBody>
                                {ticketTags.map((ticketTag) => (
                                    <TableRow key={ticketTag.id}>
                                        <TableCell>
                                            <Link
                                                className='font-bold text-black text-sm underline'
                                                href={`/admin/ticket-tags/${ticketTag.id}`}
                                            >
                                                {ticketTag.label}
                                            </Link>
                                        </TableCell>
                                        <TableCell>{ticketTag.slug}</TableCell>
                                        <TableCell>{ticketTag.ticketCount}</TableCell>
                                        <TableCell>
                                            {ticketTag.updatedOn &&
                                                new Date(ticketTag.updatedOn).toLocaleDateString('en-US')}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}
