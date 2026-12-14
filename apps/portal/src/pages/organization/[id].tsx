// NPM Modules
import { Alert, Card, CardBody, Tab, Tabs } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import {
    OrganizationDeleteForm,
    OrganizationDetailsForm,
    OrganizationLogoForm,
    OrganizationMembersForm
} from 'components/molecules/forms';
import { PortalTemplate } from 'components/templates';
import AccountContext from 'utils/context/account.context';
import { hasRoleForOrganization } from 'utils/access/hasRoleForOrganization';
import { isReadOnlyOrganization } from 'utils/access/isReadOnlyOrganization';
import { getOrganizationLogoURL } from 'utils/organization/getOrganizationLogoURL';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

interface PageProps {
    router: NextRouter;
}

interface PageState {
    errorMessage: string;
    isError: boolean;
    organization: OrganizationDTO | null;
    showSpinner: boolean;
}

/** Detail page for a single Organization. Fetched client-side (not
 * `getStaticProps`, unlike Business/Directory/NonProfit/Podcast) since this
 * data is auth-scoped and can't be resolved at build time. A deactivated organization is shown without the controls
 * that would change it, except to platform staff. */
class OrganizationSinglePage extends React.Component<PageProps, PageState> {
    static contextType = AccountContext;

    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            isError: false,
            organization: null,
            showSpinner: false
        };

        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
    }

    componentDidMount(): void {
        this.onLoadOrganizationRetrieve();
    }

    /** This page has no `getStaticProps`/`getServerSideProps`, so on a hard
     * load Next pre-renders it with an empty `router.query` and only fills
     * in `id` after hydration — after `componentDidMount` has already run.
     * Client-side navigation has the id at mount and never reaches this. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            this.onLoadOrganizationRetrieve();
        }
    }

    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    private get organizationID(): string {
        return String(this.props.router.query.id ?? '');
    }

    private async onLoadOrganizationRetrieve() {
        if (!this.organizationID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization/${this.organizationID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ organization: res.data.data });
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to load this organization.'
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { organization } = this.state;

        return (
            <PortalTemplate documentTitle='Organization Details' pageTitle='Organizations'>
                <Spinner showSpinner={this.state.showSpinner} />
                {this.state.isError && (
                    <Alert
                        className='lg:m-10 m-4'
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.errorMessage}
                        role='alert'
                        aria-live='assertive'
                    />
                )}
                {organization && (
                    <AccountContext.Consumer>
                        {(context) => {
                            const isOrgAdmin = hasRoleForOrganization(
                                context,
                                AccountRole.OrganizationAdmin,
                                organization.id
                            );

                            const isReadOnly = isReadOnlyOrganization(context, organization);
                            const canEdit = isOrgAdmin && !isReadOnly;

                            return (
                                <div
                                    id='organization-page'
                                    className='bg-greenDarkest lg:m-20 lg:p-10 lg:w-8/12 m-4 p-4 rounded-2xl'
                                >
                                    {organization.isActive === false && (
                                        <Alert
                                            className='mb-6'
                                            color='warning'
                                            title={
                                                isReadOnly
                                                    ? 'This organization is deactivated, so it is read only.'
                                                    : 'This organization is deactivated.'
                                            }
                                            variant='faded'
                                        />
                                    )}
                                    <Tabs
                                        aria-label='Options'
                                        isVertical={true}
                                        className='account-page-tabs'
                                        classNames={{
                                            base: 'lg:w-3/12 w-full',
                                            tabList: 'flex-row! flex-wrap lg:flex-col! w-full',
                                            tabWrapper: 'flex-col lg:flex-row'
                                        }}
                                        size='lg'
                                    >
                                        <Tab key='details' title='Details' className='w-full'>
                                            <Card className='w-full'>
                                                <CardBody className='lg:p-10 p-4'>
                                                    <h2 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Organization Details
                                                    </h2>
                                                    <OrganizationDetailsForm
                                                        isEditable={canEdit}
                                                        organization={organization}
                                                        onFormResponseReceived={this.handleFormResponseReceived}
                                                        onFormSubmit={this.handleFormSubmit}
                                                    />
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        <Tab key='logo' title='Logo' className='w-full'>
                                            <Card className='w-full'>
                                                <CardBody className='lg:p-10 p-4'>
                                                    <h2 className='font-bold mb-5 text-2xl text-greenDarkest'>Logo</h2>
                                                    {canEdit && (
                                                        <OrganizationLogoForm
                                                            organization={organization}
                                                            onFormResponseReceived={this.handleFormResponseReceived}
                                                            onFormSubmit={this.handleFormSubmit}
                                                        />
                                                    )}
                                                    <h2 className='font-bold my-5 text-2xl text-greenDarkest'>
                                                        Current Logo Preview
                                                    </h2>
                                                    <img
                                                        src={getOrganizationLogoURL(organization)}
                                                        loading='lazy'
                                                        alt={`${organization.name} Logo`}
                                                        className='border border-greenDarkest'
                                                    />
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        <Tab key='members' title='Members' className='w-full'>
                                            <Card className='w-full'>
                                                <CardBody className='lg:p-10 p-4'>
                                                    <h2 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Members
                                                    </h2>
                                                    {isOrgAdmin ? (
                                                        <OrganizationMembersForm
                                                            isReadOnly={isReadOnly}
                                                            organizationID={organization.id}
                                                        />
                                                    ) : (
                                                        <p>Only an organization admin can view members.</p>
                                                    )}
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        <Tab key='delete' title='Delete' className='w-full'>
                                            <Card className='w-full'>
                                                <CardBody className='lg:p-10 p-4'>
                                                    <h2 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Delete
                                                    </h2>
                                                    {isOrgAdmin && organization.isActive !== false ? (
                                                        <>
                                                            <p className='mb-6'>
                                                                Are you sure you want to delete this organization? If
                                                                so, click the button below. This will deactivate the
                                                                organization immediately.
                                                            </p>
                                                            <OrganizationDeleteForm
                                                                organization={organization}
                                                                onFormResponseReceived={this.handleFormResponseReceived}
                                                                onFormSubmit={this.handleFormSubmit}
                                                            />
                                                        </>
                                                    ) : (
                                                        <p>
                                                            {organization.isActive === false
                                                                ? 'This organization is already deactivated.'
                                                                : 'Only an organization admin can delete this organization.'}
                                                        </p>
                                                    )}
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                    </Tabs>
                                </div>
                            );
                        }}
                    </AccountContext.Consumer>
                )}
            </PortalTemplate>
        );
    }
}

export default withRouter(OrganizationSinglePage);
