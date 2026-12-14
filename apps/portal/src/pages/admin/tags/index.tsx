// NPM Modules
import { Alert, Link, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import TagDTO from '@mayday-command/utils/dtos/Tag.dto';

// Custom Modules
import { AdminTemplate } from 'components/templates';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The tags, and the request's loading and error state. */
interface PageState {
    errorMessage: string;
    isLoading: boolean;
    tags: TagDTO[];
}

/** Platform admins' list of every tag. */
export default class AdminTagsPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = { errorMessage: '', isLoading: true, tags: [] };
    }

    componentDidMount(): void {
        this.onLoadTags();
    }

    private async onLoadTags() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/tag`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isLoading: false, tags: res.data.data });
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, isLoading, tags } = this.state;

        return (
            <AdminTemplate documentTitle='Tags | Admin' pageTitle='Tag Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>Tags</h1>

                    <div className='flex justify-end mb-4'>
                        <Link
                            className='bg-safetyYellow font-bold px-4 py-2 rounded-lg text-black uppercase'
                            href='/admin/tags/create'
                        >
                            Create Tag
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

                    {isLoading && <p>Loading tags...</p>}

                    {!isLoading && !errorMessage && tags.length === 0 && <p>There are no tags yet.</p>}

                    {!isLoading && tags.length > 0 && (
                        <Table aria-label='Tags' classNames={{ th: 'bg-black font-bold text-safetyYellow text-sm' }}>
                            <TableHeader>
                                <TableColumn>Label</TableColumn>
                                <TableColumn>Slug</TableColumn>
                                <TableColumn>Tickets</TableColumn>
                                <TableColumn>Last updated</TableColumn>
                            </TableHeader>
                            <TableBody>
                                {tags.map((tag) => (
                                    <TableRow key={tag.id}>
                                        <TableCell>
                                            <Link
                                                className='font-bold text-black text-sm underline'
                                                href={`/admin/tags/${tag.id}`}
                                            >
                                                {tag.label}
                                            </Link>
                                        </TableCell>
                                        <TableCell>{tag.slug}</TableCell>
                                        <TableCell>{tag.ticketCount}</TableCell>
                                        <TableCell>
                                            {tag.updatedOn && new Date(tag.updatedOn).toLocaleDateString('en-US')}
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
