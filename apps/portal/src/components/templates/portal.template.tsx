// NPM Modules
import {
    Avatar,
    AvatarIcon,
    Dropdown,
    DropdownItem,
    DropdownMenu,
    DropdownTrigger,
    Link,
    Navbar,
    NavbarBrand,
    NavbarContent
} from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';
import { getCookie, setCookie } from 'typescript-cookie';

// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import { staffAccessRoles } from '@mayday-command/utils/constants/roles.constants';

// Custom Modules
import BuildingIcon from 'components/atoms/BuildingIcon';
import ChevronDownIcon from 'components/atoms/ChevronDownIcon';
import HouseIcon from 'components/atoms/HouseIcon';
import SkullIcon from 'components/atoms/SkullIcon';
import Spinner from 'components/atoms/Spinner';
import { OnboardingModal } from 'components/organisms';
import PortalMenu, { PortalMenuSection, getActiveSectionKeys } from 'components/organisms/portal.menu';
import { getAccessibleOrganizations } from 'utils/access/getAccessibleOrganizations';
import { hasAnyRole } from 'utils/access/hasRole';
import AccountContext from 'utils/context/account.context';
import OrganizationContext from 'utils/context/organization.context';
import { getActiveStep, getApplicableSteps, getOnboardingState } from 'utils/onboarding/steps';

interface PageProps {
    children: any;
    pageTitle: string;
}

interface PageState {
    account: AccountDTO | null;
    anchorEl: HTMLElement | null;
    /** Keys of the sidebar groups currently open. */
    expandedKeys: string[];
    hasOrgs: boolean;
    isLoginActive: boolean;
    isMenuOpen: boolean;
    /** The user closed the organization step. Only that step can be closed,
     * and the flag only lasts for this page load, so it reopens next time
     * the account lands on the dashboard while still orgless. */
    isOrganizationDismissed: boolean;
    /** The user asked to add an organization (the "Add Organization"
     * button) rather than being prompted for one. */
    isOrganizationRequested: boolean;
    organization: OrganizationDTO | null;
    organizationInitialView: 'choice' | 'create';
    organizationList: OrganizationDTO[];
}

/** Cookie holding the currently-selected organization's ID (cookie + full
 * reload on switch, rather than in-memory context propagation). */
const organizationCookieName = 'mayday-command-organizationID';

export default class PortalTemplate extends React.Component<PageProps, PageState> {
    static contextType = AccountContext;

    constructor(props: PageProps) {
        super(props);
        this.state = {
            account: null,
            anchorEl: null,
            expandedKeys: [],
            hasOrgs: false,
            isLoginActive: false,
            isMenuOpen: false,
            isOrganizationDismissed: false,
            isOrganizationRequested: false,
            organization: null,
            organizationInitialView: 'choice',
            organizationList: []
        };

        this.handleClickLogout = this.handleClickLogout.bind(this);
        this.handleMenuToggle = this.handleMenuToggle.bind(this);
        this.handleOnboardingClose = this.handleOnboardingClose.bind(this);
        this.handleOnboardingStepComplete = this.handleOnboardingStepComplete.bind(this);
        this.openCreateOrganizationModal = this.openCreateOrganizationModal.bind(this);
    }

    componentDidMount(): void {
        // Read after mount, not in render, so the server and first client render agree.
        this.setState({ expandedKeys: getActiveSectionKeys(this.getMenuSections(), window.location.pathname) });
        this.onLoadAccountRetrieve();
    }

    /** Opens or closes one sidebar group. */
    private handleMenuToggle(key: string, isOpen: boolean) {
        this.setState((state) => ({
            expandedKeys: isOpen
                ? [...state.expandedKeys.filter((expandedKey) => expandedKey !== key), key]
                : state.expandedKeys.filter((expandedKey) => expandedKey !== key)
        }));
    }

    /** The sidebar, as data. Groups the listing and upcoming items so twelve flat entries become a few. */
    private getMenuSections(): PortalMenuSection[] {
        const isStaff = hasAnyRole(this.state.account, staffAccessRoles);

        return [
            {
                icon: <SkullIcon />,
                isVisible: isStaff,
                items: [{ href: '/admin', key: 'admin', label: 'Accounts' }],
                key: 'admin',
                label: 'Admin'
            },
            { href: '/', icon: <HouseIcon />, isVisible: true, key: 'dashboard', label: 'Dashboard' },
            {
                href: '/organization',
                icon: <BuildingIcon />,
                isVisible: true,
                key: 'organization',
                label: 'Organizations'
            }
        ];
    }

    /** Closes the onboarding modal without creating an org. Only the
     * organization step ever calls this — `OnboardingModal` doesn't offer
     * a way to close the others. */
    private handleOnboardingClose() {
        this.setState({ isOrganizationDismissed: true, isOrganizationRequested: false });
    }

    /** A step may now be satisfied (email verified, status approved), so
     * re-read the account. `getActiveStep` then picks the next step, or
     * none, with no reload. */
    private async handleOnboardingStepComplete() {
        await this.onLoadAccountRetrieve();
    }

    /** Exposed via `OrganizationContext` so pages other than the
     * onboarding flow (e.g. the "Add Organization" button on
     * `/organization`) can open the same modal instance. */
    private openCreateOrganizationModal() {
        this.setState({
            isOrganizationDismissed: false,
            isOrganizationRequested: true,
            organizationInitialView: 'create'
        });
    }

    private async handleClickLogout() {
        console.log('Header-handleClickLogout: clicked');

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/logout`,
            withCredentials: true
        })
            .then((res) => {
                console.log('Header-handleClickLogout: Success\n', res.statusText);
                window.sessionStorage.clear();
                window.location.assign(process.env.NEXT_PUBLIC_PORTAL_URL);
            })
            .catch((error) => {
                console.log('Header-handleClickLogout: Error Received\n', error);
            });
    }

    private async onLoadAccountRetrieve() {
        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/`,
            withCredentials: true
        })
            .then((res) => {
                const account: AccountDTO = res.data.data;
                const organizationList = getAccessibleOrganizations(account);

                this.setState({
                    account,
                    hasOrgs: organizationList.length > 0,
                    isLoginActive: true,
                    organization: this.getSelectedOrganization(organizationList),
                    organizationList
                });
            })
            .catch((error) => {
                console.log('Error Received:\n', error);
                this.redirectIfUserNotFound();
            });
    }

    /** The org named by the selection cookie, if `organizationList` still
     * holds it — otherwise the first accessible org, if any. */
    private getSelectedOrganization(organizationList: OrganizationDTO[]): OrganizationDTO | null {
        const selectedID = getCookie(organizationCookieName);
        const matched = organizationList.find((organization) => organization.id === selectedID);

        return matched ?? organizationList[0] ?? null;
    }

    private handleOrganizationChange(organizationID: string) {
        setCookie(organizationCookieName, organizationID, {
            domain: process.env.NEXT_PUBLIC_DOMAIN_COOKIE,
            path: '/',
            sameSite: 'lax',
            secure: true
        });
        window.location.reload();
    }

    private redirectIfUserNotFound() {
        if (this.state.isLoginActive === false) {
            this.redirectToLogin();
        }
        return;
    }

    /** Sends the user to the portal's login page. */
    private redirectToLogin() {
        Router.push('/login');
    }

    render() {
        if (this.state.isLoginActive === true) {
            const onboardingState = getOnboardingState(this.state.account, {
                isOnDashboard: window.location.pathname === '/',
                isOrganizationRequested: this.state.isOrganizationRequested
            });
            const activeStep = getActiveStep(onboardingState);
            // A step that can't be closed gates the whole session, and the API
            // rejects an unverified account anyway, so the page behind the
            // modal isn't rendered at all rather than left to fail its own calls.
            const isOnboardingBlocking = activeStep !== null && !activeStep.isDismissable;
            const isOnboardingOpen =
                activeStep !== null && (!activeStep.isDismissable || !this.state.isOrganizationDismissed);

            return (
                <AccountContext.Provider value={this.state.account}>
                    <Navbar className='bg-sandLight' maxWidth='full'>
                        <NavbarBrand>
                            <Link href='/'>
                                <img
                                    src='/img/logo/logo-horizontal-black.png'
                                    alt='Mayday Command Logo'
                                    className='p-4'
                                    loading='lazy'
                                    width={180}
                                />
                            </Link>
                        </NavbarBrand>
                        <NavbarContent as='div' className='bg-sandLight' justify='center'>
                            <h1 className='font-bold p-3 text-2xl text-greenDarkest'>{this.props.pageTitle}</h1>
                        </NavbarContent>
                        <NavbarContent as='div' justify='end'>
                            {this.state.organizationList.length > 0 && (
                                <Dropdown placement='bottom-end'>
                                    <DropdownTrigger>
                                        <button
                                            className='bg-greenDarkest cursor-pointer flex font-bold gap-2 items-center mr-4 px-4 py-2 rounded-lg text-sandLight'
                                            type='button'
                                        >
                                            {this.state.organization?.name ?? 'Select Organization'}
                                            <ChevronDownIcon />
                                        </button>
                                    </DropdownTrigger>
                                    <DropdownMenu aria-label='Organization Selection' variant='flat'>
                                        {this.state.organizationList.map((organization) => (
                                            <DropdownItem
                                                key={organization.id}
                                                onPress={() => this.handleOrganizationChange(organization.id)}
                                            >
                                                {organization.name}
                                            </DropdownItem>
                                        ))}
                                    </DropdownMenu>
                                </Dropdown>
                            )}
                            <Dropdown placement='bottom-end' className='bg-greenDarkest'>
                                <DropdownTrigger className='cursor-pointer'>
                                    <Avatar
                                        isBordered
                                        as='button'
                                        className='transition-transform'
                                        color='danger'
                                        name=''
                                        size='sm'
                                        icon={<AvatarIcon />}
                                    />
                                </DropdownTrigger>
                                <DropdownMenu aria-label='Profile Actions' variant='flat'>
                                    <DropdownItem key='profile' className='h-14 gap-2'>
                                        <p className='font-semibold text-sandLight'>{`${this.state.account.firstName} ${this.state.account.lastName}`}</p>
                                    </DropdownItem>
                                    <DropdownItem key='account'>
                                        <Link className='dropdown-item text-sandLight' href='/account'>
                                            My Account
                                        </Link>
                                    </DropdownItem>
                                    <DropdownItem
                                        key='logout'
                                        className='text-sandLight'
                                        color='danger'
                                        onPress={this.handleClickLogout}
                                    >
                                        <p className='text-base'>Logout</p>
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        </NavbarContent>
                    </Navbar>
                    <section className='flex w-full'>
                        <aside className='mt-5 w-56'>
                            <PortalMenu
                                expandedKeys={this.state.expandedKeys}
                                onToggle={this.handleMenuToggle}
                                sections={this.getMenuSections()}
                            />
                        </aside>
                        <main className='w-full'>
                            <OrganizationContext.Provider
                                value={{
                                    organization: this.state.organization,
                                    organizationList: this.state.organizationList,
                                    openCreateOrganizationModal: this.openCreateOrganizationModal
                                }}
                            >
                                {isOnboardingBlocking ? null : this.props.children}
                            </OrganizationContext.Provider>
                        </main>
                    </section>
                    <OnboardingModal
                        account={this.state.account}
                        activeStep={activeStep}
                        applicableSteps={getApplicableSteps(onboardingState)}
                        isOpen={isOnboardingOpen}
                        organizationInitialView={this.state.organizationInitialView}
                        onClose={this.handleOnboardingClose}
                        onLogout={this.handleClickLogout}
                        onStepComplete={this.handleOnboardingStepComplete}
                    />
                </AccountContext.Provider>
            );
        } else {
            return <Spinner showSpinner={true} />;
        }
    }
}
