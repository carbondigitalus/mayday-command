// NPM Modules
import { Alert, Chip, Link, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import TeamDTO from '@mayday-command/utils/dtos/Team.dto';

// Custom Modules
import { AdminTemplate } from 'components/templates';

/** The teams, and the request's loading and error state. */
interface PageState {
    errorMessage: string;
    isError: boolean;
    isLoading: boolean;
    teams: TeamDTO[];
}

/** Platform admins' list of every team, inactive ones included. */
export default class AdminTeamsPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = { errorMessage: '', isError: false, isLoading: true, teams: [] };
    }

    componentDidMount(): void {
        void this.onLoadTeams();
    }

    private async onLoadTeams() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/team`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isLoading: false, teams: res.data.data });
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'Unable to load teams.',
                    isError: true,
                    isLoading: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, isError, isLoading, teams } = this.state;

        return (
            <AdminTemplate documentTitle='Teams | Admin' pageTitle='Team Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>Teams</h1>

                    <div className='flex justify-end mb-4'>
                        <Link
                            className='bg-safetyYellow font-bold px-4 py-2 rounded-lg text-black uppercase'
                            href='/admin/teams/create'
                        >
                            Create Team
                        </Link>
                    </div>

                    {isError && (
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

                    {isLoading && <p>Loading teams...</p>}

                    {!isLoading && !isError && teams.length === 0 && <p>There are no teams yet.</p>}

                    {!isLoading && teams.length > 0 && (
                        <Table aria-label='Teams' classNames={{ th: 'bg-black font-bold text-safetyYellow text-sm' }}>
                            <TableHeader>
                                <TableColumn>Name</TableColumn>
                                <TableColumn>Code</TableColumn>
                                <TableColumn>Members</TableColumn>
                                <TableColumn>Status</TableColumn>
                                <TableColumn>Last updated</TableColumn>
                            </TableHeader>
                            <TableBody>
                                {teams.map((team) => (
                                    <TableRow key={team.id}>
                                        <TableCell>
                                            <Link
                                                className='font-bold text-black text-sm underline'
                                                href={`/admin/teams/${team.id}`}
                                            >
                                                {team.name}
                                            </Link>
                                        </TableCell>
                                        <TableCell>{team.code}</TableCell>
                                        <TableCell>{team.memberCount}</TableCell>
                                        <TableCell>
                                            <Chip color={team.isActive ? 'success' : 'danger'} variant='solid'>
                                                {team.isActive ? 'Active' : 'Inactive'}
                                            </Chip>
                                        </TableCell>
                                        <TableCell>
                                            {team.updatedOn && new Date(team.updatedOn).toLocaleDateString('en-US')}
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
