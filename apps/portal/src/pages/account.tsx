// NPM Modules
import { Card, CardBody, Tab, Tabs } from '@heroui/react';
import { NextRouter, withRouter } from 'next/router';
import * as React from 'react';

// Custom Modules
import {
    AccountAccessForm,
    AccountDependentsForm,
    AccountDetailsForm,
    AccountInvitesForm,
    AccountSecurityForm,
    AccountSettingsForm
} from 'components/molecules/forms';
import { PortalTemplate } from 'components/templates';
import Spinner from 'components/atoms/Spinner';
import AccountContext from 'utils/context/account.context';
import AccountType from '@mayday-command/utils/enums/AccountType.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

interface PageProps {
    router: NextRouter;
}

interface PageState {
    showSpinner: boolean;
}

class AccountPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            showSpinner: false
        };

        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleTabChange = this.handleTabChange.bind(this);
    }

    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    handleTabChange(key: string) {
        const { router } = this.props;
        router.push({ pathname: router.pathname, query: { tab: key } }, undefined, { shallow: true });
    }

    render() {
        const preselectedRole =
            typeof this.props.router.query.role === 'string' ? this.props.router.query.role : undefined;
        // A `?role=` link only means something on the Access tab, so it opens there unless a tab is named.
        const activeTab = (this.props.router.query.tab as string) || (preselectedRole ? 'access' : 'account');

        return (
            <PortalTemplate pageTitle='My Account'>
                <AccountContext.Consumer>
                    {(account) => {
                        const isVerifiedVeteran =
                            account?.accountType === AccountType.Veteran &&
                            account?.verifications?.veteran?.status === VerificationStatus.Verified;

                        return (
                            <>
                                <Spinner showSpinner={this.state.showSpinner} />
                                <div id='account-page' className='bg-greenDarkest m-20 p-10 rounded-2xl w-8/12'>
                                    <Tabs
                                        aria-label='Options'
                                        isVertical={true}
                                        className='account-page-tabs w-3/12'
                                        size='lg'
                                        selectedKey={activeTab}
                                        onSelectionChange={(key) => this.handleTabChange(key as string)}
                                    >
                                        <Tab
                                            key='account'
                                            title='Account'
                                            className='w-full'
                                            isDisabled={activeTab === 'account'}
                                        >
                                            <Card className='w-full'>
                                                <CardBody className='p-10'>
                                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Account Details
                                                    </h3>
                                                    <AccountDetailsForm
                                                        onFormResponseReceived={this.handleFormResponseReceived}
                                                        onFormSubmit={this.handleFormSubmit}
                                                    />
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        <Tab key='access' title='Access' isDisabled={activeTab === 'access'}>
                                            <Card>
                                                <CardBody className='p-10'>
                                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Access
                                                    </h3>
                                                    <AccountAccessForm preselectedRole={preselectedRole} />
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        <Tab key='security' title='Security' isDisabled={activeTab === 'security'}>
                                            <Card>
                                                <CardBody className='p-10'>
                                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Security
                                                    </h3>
                                                    <AccountSecurityForm
                                                        onFormResponseReceived={this.handleFormResponseReceived}
                                                        onFormSubmit={this.handleFormSubmit}
                                                    />
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        {isVerifiedVeteran && (
                                            <Tab
                                                key='dependents'
                                                title='Dependents'
                                                isDisabled={activeTab === 'dependents'}
                                            >
                                                <Card>
                                                    <CardBody className='p-10'>
                                                        <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                            Invite a Dependent
                                                        </h3>
                                                        <AccountDependentsForm />
                                                    </CardBody>
                                                </Card>
                                            </Tab>
                                        )}
                                        <Tab key='invites' title='Invites' isDisabled={activeTab === 'invites'}>
                                            <Card>
                                                <CardBody className='p-10'>
                                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Invites
                                                    </h3>
                                                    <AccountInvitesForm />
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        <Tab key='settings' title='Settings' isDisabled={activeTab === 'settings'}>
                                            <Card>
                                                <CardBody className='p-10'>
                                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Settings
                                                    </h3>
                                                    <AccountSettingsForm />
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                        <Tab
                                            key='notifications'
                                            title='Notifications'
                                            isDisabled={activeTab === 'notifications'}
                                        >
                                            <Card>
                                                <CardBody className='p-10'>
                                                    <h3 className='font-bold mb-5 text-2xl text-greenDarkest'>
                                                        Notifications: Coming Soon
                                                    </h3>
                                                    <p>
                                                        This section will be used for the config of your email and phone
                                                        notifications. Any mobile app notification settings will be
                                                        managed in the app itself.
                                                    </p>
                                                </CardBody>
                                            </Card>
                                        </Tab>
                                    </Tabs>
                                </div>
                            </>
                        );
                    }}
                </AccountContext.Consumer>
            </PortalTemplate>
        );
    }
}

export default withRouter(AccountPage);
