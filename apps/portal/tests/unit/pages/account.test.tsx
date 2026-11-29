// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AccountPageImport from '@/pages/account';
import AccountContext from '@/utils/context/account.context';
import AccountType from '@mayday-command/utils/enums/AccountType.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

// `withRouter` is mocked below to an identity function, so the imported
// component actually accepts `router` directly - cast past the real
// `next/router` type (which excludes it) to reflect that at the type level.
const AccountPage = AccountPageImport as unknown as React.ComponentType<{
    router: {
        pathname: string;
        push: jest.Mock;
        query: { tab?: string };
    };
}>;

const verifiedVeteran: any = {
    accountType: AccountType.Veteran,
    verifications: { veteran: { status: VerificationStatus.Verified } }
};

const buildRouter = (tab?: string, role?: string) =>
    ({
        pathname: '/account',
        push: jest.fn(),
        query: { ...(tab ? { tab } : {}), ...(role ? { role } : {}) }
    }) as any;

jest.mock('next/router', () => ({
    withRouter: (Component: any) => Component
}));

jest.mock('@heroui/react', () => ({
    Card: ({ children, ...props }: any) => (
        <div data-testid='card' {...props}>
            {children}
        </div>
    ),
    CardBody: ({ children, ...props }: any) => (
        <div data-testid='card-body' {...props}>
            {children}
        </div>
    ),
    Tab: ({ children, title, isDisabled }: any) => (
        <div data-testid={`tab-${title}`} data-disabled={String(!!isDisabled)}>
            <span>{title}</span>
            {children}
        </div>
    ),
    Tabs: ({ children, selectedKey, onSelectionChange }: any) => (
        <div data-testid='tabs' data-selected-key={selectedKey}>
            <button data-testid='select-invites-tab' onClick={() => onSelectionChange('invites')}>
                Select Invites Tab
            </button>
            {children}
        </div>
    )
}));

jest.mock('components/templates', () => ({
    PortalTemplate: function MockPortalTemplate(props: { children: React.ReactNode; pageTitle: string }) {
        return (
            <div data-testid='portal-template' data-page-title={props.pageTitle}>
                {props.children}
            </div>
        );
    }
}));

jest.mock('components/atoms/Spinner', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('components/molecules/forms', () => ({
    AccountAccessForm: function MockAccountAccessForm(props: { preselectedRole?: string }) {
        return <div data-testid='account-access-form' data-preselected-role={props.preselectedRole ?? ''} />;
    },
    AccountDependentsForm: function MockAccountDependentsForm() {
        return <div data-testid='account-dependents-form' />;
    },
    AccountDetailsForm: function MockAccountDetailsForm(props: {
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
    }) {
        return (
            <div data-testid='account-details-form'>
                <button onClick={props.onFormSubmit}>Details Submit</button>
                <button onClick={props.onFormResponseReceived}>Details Response Received</button>
            </div>
        );
    },
    AccountInvitesForm: function MockAccountInvitesForm() {
        return <div data-testid='account-invites-form' />;
    },
    AccountSecurityForm: function MockAccountSecurityForm(props: {
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
    }) {
        return (
            <div data-testid='account-security-form'>
                <button onClick={props.onFormSubmit}>Security Submit</button>
                <button onClick={props.onFormResponseReceived}>Security Response Received</button>
            </div>
        );
    },
    AccountSettingsForm: function MockAccountSettingsForm() {
        return <div data-testid='account-settings-form' />;
    }
}));

describe('AccountPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the portal template with the My Account title', () => {
            render(<AccountPage router={buildRouter()} />);

            expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'My Account');
        });

        it('renders all account tabs and their forms for a verified Veteran', () => {
            render(
                <AccountContext.Provider value={verifiedVeteran}>
                    <AccountPage router={buildRouter()} />
                </AccountContext.Provider>
            );

            expect(screen.getByTestId('account-details-form')).toBeTruthy();
            expect(screen.getByTestId('account-dependents-form')).toBeTruthy();
            expect(screen.getByTestId('account-access-form')).toBeTruthy();
            expect(screen.getByTestId('account-security-form')).toBeTruthy();
            expect(screen.getByTestId('account-invites-form')).toBeTruthy();
            expect(screen.getByTestId('account-settings-form')).toBeTruthy();
            expect(screen.getByText('Notifications: Coming Soon')).toBeTruthy();
        });

        it('hides the Dependents tab entirely when the account is not a verified Veteran', () => {
            render(<AccountPage router={buildRouter()} />);

            expect(screen.queryByTestId('tab-Dependents')).toBeNull();
            expect(screen.queryByTestId('account-dependents-form')).toBeNull();
        });

        it('hides the Dependents tab for an unverified Veteran', () => {
            render(
                <AccountContext.Provider value={{ accountType: AccountType.Veteran, verifications: undefined } as any}>
                    <AccountPage router={buildRouter()} />
                </AccountContext.Provider>
            );

            expect(screen.queryByTestId('tab-Dependents')).toBeNull();
        });

        it('does not render the spinner by default', () => {
            render(<AccountPage router={buildRouter()} />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('tab selection', () => {
        it('defaults the active tab to "account" when the URL has no tab query', () => {
            render(<AccountPage router={buildRouter()} />);

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'account');
        });

        it('reflects the tab named in the URL query', () => {
            render(<AccountPage router={buildRouter('invites')} />);

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'invites');
        });

        it('opens the Access tab when a role is named without a tab', () => {
            render(<AccountPage router={buildRouter(undefined, 'magazine:contributor')} />);

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'access');
        });

        it('keeps an explicitly named tab even when a role is named', () => {
            render(<AccountPage router={buildRouter('security', 'magazine:contributor')} />);

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'security');
        });

        it('passes the role from the URL to the Access form', () => {
            render(<AccountPage router={buildRouter('access', 'magazine:columnist')} />);

            expect(screen.getByTestId('account-access-form')).toHaveAttribute(
                'data-preselected-role',
                'magazine:columnist'
            );
        });

        it('passes no role to the Access form when the URL has none', () => {
            render(<AccountPage router={buildRouter('access')} />);

            expect(screen.getByTestId('account-access-form')).toHaveAttribute('data-preselected-role', '');
        });

        it('disables only the currently active tab', () => {
            render(<AccountPage router={buildRouter('security')} />);

            expect(screen.getByTestId('tab-Security')).toHaveAttribute('data-disabled', 'true');
            expect(screen.getByTestId('tab-Account')).toHaveAttribute('data-disabled', 'false');
            expect(screen.getByTestId('tab-Access')).toHaveAttribute('data-disabled', 'false');
        });

        it('shallow-pushes the selected tab onto the URL query', () => {
            const router = buildRouter();
            render(<AccountPage router={router} />);

            fireEvent.click(screen.getByTestId('select-invites-tab'));

            expect(router.push).toHaveBeenCalledWith({ pathname: '/account', query: { tab: 'invites' } }, undefined, {
                shallow: true
            });
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the details form is submitted', async () => {
            render(<AccountPage router={buildRouter()} />);

            await act(async () => {
                fireEvent.click(screen.getByText('Details Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });

        it('shows the spinner when the security form is submitted', async () => {
            render(<AccountPage router={buildRouter()} />);

            await act(async () => {
                fireEvent.click(screen.getByText('Security Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<AccountPage router={buildRouter()} />);

            await act(async () => {
                fireEvent.click(screen.getByText('Details Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('Details Response Received'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
