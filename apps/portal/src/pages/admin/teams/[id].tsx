// NPM Modules
import { Alert, Tab } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Shared Modules
import TeamDTO from '@mayday-command/utils/dtos/Team.dto';

// Custom Modules
import TeamDetailsForm from 'components/molecules/forms/team/details.molecule';
import TeamMembersForm from 'components/molecules/forms/team/members.molecule';
import URLTabs from 'components/molecules/url-tabs.molecule';
import { AdminTemplate } from 'components/templates';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The router, for the team ID in the URL. */
interface PageProps {
    router: NextRouter;
}

/** The team, and the request's loading and error state. */
interface PageState {
    errorMessage: string;
    isLoading: boolean;
    team: TeamDTO | null;
}

/** Platform admins' page for editing one team. */
class AdminTeamPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = { errorMessage: '', isLoading: true, team: null };
    }

    componentDidMount(): void {
        void this.onLoadTeam();
    }

    /** On a hard load Next fills in `router.query.id` only after hydration, once the component has mounted. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            void this.onLoadTeam();
        }
    }

    private async onLoadTeam() {
        if (!this.teamID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/team/${this.teamID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isLoading: false, team: res.data.data });
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    private get teamID(): string {
        return String(this.props.router.query.id ?? '');
    }

    render() {
        const { errorMessage, isLoading, team } = this.state;

        return (
            <AdminTemplate documentTitle='Team Details | Admin' pageTitle='Team Administration'>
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

                    {isLoading && <p>Loading team...</p>}

                    {team && (
                        <>
                            <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                                {team.name}
                            </h1>
                            {/** Both panels stay mounted, so switching tabs keeps edits and the member list. */}
                            <URLTabs aria-label='Team sections' className='mb-4' destroyInactiveTabPanel={false}>
                                <Tab key='details' title='Details'>
                                    <div className='max-w-2xl w-full'>
                                        <TeamDetailsForm
                                            team={team}
                                            key={team.id}
                                            onSaved={(saved) => this.setState({ team: { ...team, ...saved } })}
                                        />
                                    </div>
                                </Tab>
                                <Tab key='members' title='Members'>
                                    <div className='max-w-2xl w-full'>
                                        <TeamMembersForm
                                            teamID={this.teamID}
                                            key={team.id}
                                            memberList={team.accountList ?? []}
                                        />
                                    </div>
                                </Tab>
                            </URLTabs>
                        </>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}

export default withRouter(AdminTeamPage);
