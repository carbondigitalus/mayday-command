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
import Head from 'next/head';
import Router from 'next/router';
import * as React from 'react';
import { getCookie, setCookie } from 'typescript-cookie';

// Shared Modules
import { brand, logos } from '@mayday-command/branding-config';
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import ChevronDownIcon from 'components/atoms/icons/chevron-down.atom';
import MenuIcon from 'components/atoms/icons/menu.atom';
import Spinner from 'components/atoms/spinner.atom';
import SkipLink, { mainContentID } from 'components/atoms/skip-link.atom';
import { OnboardingModal } from 'components/organisms';
import AdminMenu from 'components/organisms/admin.menu';
import MainMenu from 'components/organisms/main.menu';
import { getAccessibleOrganizations } from 'utils/access/getAccessibleOrganizations';
import { hasRole } from 'utils/access/hasRole';
import AccountContext from 'utils/context/account.context';
import OrganizationContext from 'utils/context/organization.context';
import { getActiveStep, getApplicableSteps, getOnboardingState } from 'utils/onboarding/steps';

interface PageProps {
    children: any;
    /** What the browser tab says before `| Mayday Command`, when `pageTitle` doesn't tell this page from another. */
    documentTitle?: string;
    /** Shows the admin area's frame, and turns away anyone but a platform admin. */
    isAdminArea?: boolean;
    pageTitle: string;
}

interface PageState {
    account: AccountDTO | null;
    anchorEl: HTMLElement | null;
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

    /** The button that opens the menu on a phone, so Escape can give focus back to it. */
    private menuButtonRef = React.createRef<HTMLButtonElement>();

    constructor(props: PageProps) {
        super(props);
        this.state = {
            account: null,
            anchorEl: null,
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
        this.handleKeyDown = this.handleKeyDown.bind(this);
        this.handleMenuToggle = this.handleMenuToggle.bind(this);
        this.handleOnboardingClose = this.handleOnboardingClose.bind(this);
        this.handleOnboardingStepComplete = this.handleOnboardingStepComplete.bind(this);
        this.openCreateOrganizationModal = this.openCreateOrganizationModal.bind(this);
    }

    componentDidMount(): void {
        document.addEventListener('keydown', this.handleKeyDown);
        this.onLoadAccountRetrieve();
    }

    componentWillUnmount(): void {
        document.removeEventListener('keydown', this.handleKeyDown);
    }

    /** The page's `<title>`, set in both of the render's branches so the server-rendered page has it too. */
    private get documentTitleTag() {
        return (
            <Head>
                <title>{`${this.props.documentTitle ?? this.props.pageTitle} | ${brand.name}`}</title>
            </Head>
        );
    }

    /** Closes the phone menu when Escape is pressed, and gives focus back to the button that opened it. */
    private handleKeyDown(event: KeyboardEvent) {
        if (event.key === 'Escape' && this.state.isMenuOpen) {
            this.setState({ isMenuOpen: false });
            this.menuButtonRef.current?.focus();
        }
    }

    /** Opens or closes the menu on a phone. From the `lg` width up the menu is always shown beside the page. */
    private handleMenuToggle() {
        this.setState((state) => ({ isMenuOpen: !state.isMenuOpen }));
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

                if (!this.isAllowed(account)) {
                    Router.replace('/');
                }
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

    /** Whether `account` may see this page. Only the admin area is restricted. */
    private isAllowed(account: AccountDTO | null): boolean {
        return !this.props.isAdminArea || hasRole(account, AccountRole.PlatformAdmin);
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
        if (this.state.isLoginActive === true && this.isAllowed(this.state.account)) {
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
                    {this.documentTitleTag}
                    <SkipLink />
                    <Navbar
                        className='bg-sandLight'
                        classNames={{
                            wrapper:
                                'gap-x-2 gap-y-1 grid grid-cols-[auto_minmax(0,1fr)_auto] lg:flex lg:px-6 px-3 py-2'
                        }}
                        height='auto'
                        maxWidth='full'
                    >
                        <button
                            aria-controls='portal-menu'
                            aria-expanded={this.state.isMenuOpen}
                            aria-label='Menu'
                            className='cursor-pointer lg:hidden order-1 p-1'
                            onClick={this.handleMenuToggle}
                            ref={this.menuButtonRef}
                            type='button'
                        >
                            <MenuIcon />
                        </button>
                        <NavbarBrand className='lg:order-none order-2'>
                            <Link href='/'>
                                <img
                                    src={logos.horizontalBlack.path}
                                    alt={logos.horizontalBlack.alt}
                                    className='lg:p-4 p-0 lg:w-[180px] w-28'
                                    loading='lazy'
                                    width={180}
                                />
                            </Link>
                        </NavbarBrand>
                        <NavbarContent
                            as='div'
                            className='bg-sandLight col-span-2 lg:col-span-1 lg:order-none min-w-0 order-4'
                            justify='center'
                        >
                            <h1 className='font-bold lg:p-3 lg:text-2xl p-1 text-greenDarkest text-xl'>
                                {this.props.pageTitle}
                            </h1>
                        </NavbarContent>
                        <NavbarContent as='div' className='contents lg:flex' justify='end'>
                            {this.props.isAdminArea && (
                                <span className='bg-black font-bold lg:mr-4 lg:order-none order-5 px-3 py-1 rounded-lg text-safetyYellow uppercase'>
                                    Admin
                                </span>
                            )}
                            {!this.props.isAdminArea && this.state.organizationList.length > 0 && (
                                <Dropdown dialogProps={{ 'aria-label': 'Organization' }} placement='bottom-end'>
                                    <DropdownTrigger>
                                        <button
                                            className='bg-greenDarkest cursor-pointer flex font-bold gap-2 items-center lg:mr-4 lg:order-none max-w-40 lg:max-w-none order-5 px-4 py-2 rounded-lg text-sandLight'
                                            type='button'
                                        >
                                            <span className='truncate'>
                                                {this.state.organization?.name ?? 'Select Organization'}
                                            </span>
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
                            <Dropdown
                                className='bg-greenDarkest'
                                dialogProps={{ 'aria-label': 'Profile' }}
                                placement='bottom-end'
                            >
                                <DropdownTrigger className='cursor-pointer'>
                                    <Avatar
                                        isBordered
                                        aria-label='Profile menu'
                                        as='button'
                                        className='lg:ml-0 lg:order-none ml-auto order-3 transition-transform'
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
                                    {hasRole(this.state.account, AccountRole.PlatformAdmin) ? (
                                        <DropdownItem key='admin'>
                                            <Link className='dropdown-item text-sandLight' href='/admin'>
                                                Admin Settings
                                            </Link>
                                        </DropdownItem>
                                    ) : null}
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
                    <section className='flex flex-col lg:flex-row w-full'>
                        <aside
                            aria-label='Menu'
                            id='portal-menu'
                            className={`${this.state.isMenuOpen ? 'block' : 'hidden'} lg:block lg:mt-5 lg:pb-0 lg:px-0 lg:w-56 pb-3 px-3`}
                        >
                            {this.props.isAdminArea ? <AdminMenu /> : <MainMenu />}
                        </aside>
                        <main className='min-w-0 outline-none w-full' id={mainContentID} tabIndex={-1}>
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
            return (
                <>
                    {this.documentTitleTag}
                    <Spinner showSpinner={true} />
                </>
            );
        }
    }
}
