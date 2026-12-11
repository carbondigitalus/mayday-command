// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import OrganizationSinglePageImport from '@/pages/organization/[id]';
import AccountContext from '@/utils/context/account.context';

// `withRouter` is mocked below to an identity function, so the imported
// component actually accepts `router` directly - cast past the real
// `next/router` type (which excludes it) to reflect that at the type level.
const OrganizationSinglePage = OrganizationSinglePageImport as unknown as React.ComponentType<{
    router: { query: { id: string } };
}>;

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('next/router', () => ({
    withRouter: (Component: any) => Component
}));

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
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
    Tab: ({ children, title }: any) => (
        <div data-testid={`tab-${title}`}>
            <span>{title}</span>
            {children}
        </div>
    ),
    Tabs: ({ children }: any) => <div data-testid='tabs'>{children}</div>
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

jest.mock('components/atoms/spinner.atom', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('components/molecules/forms', () => ({
    OrganizationDeleteForm: function MockOrganizationDeleteForm() {
        return <div data-testid='organization-delete-form' />;
    },
    OrganizationDetailsForm: function MockOrganizationDetailsForm(props: {
        isEditable: boolean;
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
    }) {
        return (
            <div data-testid='organization-details-form' data-is-editable={String(props.isEditable)}>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
            </div>
        );
    },
    OrganizationLogoForm: function MockOrganizationLogoForm() {
        return <div data-testid='organization-logo-form' />;
    },
    OrganizationMembersForm: function MockOrganizationMembersForm(props: {
        isReadOnly?: boolean;
        organizationID: string;
    }) {
        return (
            <div
                data-testid='organization-members-form'
                data-is-read-only={String(props.isReadOnly)}
                data-organization-id={props.organizationID}
            />
        );
    }
}));

const organization = { id: 'org-1', name: 'Acme Org' };

const buildRouter = (id = 'org-1') => ({ query: { id } }) as any;

const adminAccount = {
    membershipList: [{ organization: { id: 'org-1' }, role: 'organization:admin' }]
} as any;

const nonAdminAccount = {
    membershipList: [
        { organization: { id: 'org-1' }, role: 'organization:member' },
        { organization: { id: 'org-2' }, role: 'organization:admin' }
    ]
} as any;

describe('OrganizationSinglePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('fetches the organization named by the route param', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            await act(async () => {
                render(<OrganizationSinglePage router={buildRouter()} />);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization/org-1`,
                withCredentials: true
            });
        });

        it('does not fetch when the route has no id', async () => {
            await act(async () => {
                render(<OrganizationSinglePage router={buildRouter('')} />);
            });

            expect(mockedAxios).not.toHaveBeenCalled();
        });

        it('fetches once the id arrives after mount (hard load: query is empty until hydration)', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            let rerenderPage: (ui: React.ReactElement) => void = () => undefined;
            await act(async () => {
                ({ rerender: rerenderPage } = render(<OrganizationSinglePage router={buildRouter('')} />));
            });

            expect(mockedAxios).not.toHaveBeenCalled();

            await act(async () => {
                rerenderPage(<OrganizationSinglePage router={buildRouter('org-1')} />);
            });

            expect(mockedAxios).toHaveBeenCalledTimes(1);
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/organization/org-1`,
                withCredentials: true
            });
        });

        it('does not refetch on a re-render with the same id', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            let rerenderPage: (ui: React.ReactElement) => void = () => undefined;
            await act(async () => {
                ({ rerender: rerenderPage } = render(<OrganizationSinglePage router={buildRouter()} />));
            });
            await act(async () => {
                rerenderPage(<OrganizationSinglePage router={buildRouter()} />);
            });

            expect(mockedAxios).toHaveBeenCalledTimes(1);
        });

        it('shows an error alert when the fetch fails', async () => {
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'Organization not found.' } }
            });

            await act(async () => {
                render(<OrganizationSinglePage router={buildRouter()} />);
            });

            expect(screen.getByText('Organization not found.')).toBeTruthy();
        });

        it('shows a default error message when the failure carries no response', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));

            await act(async () => {
                render(<OrganizationSinglePage router={buildRouter()} />);
            });

            expect(screen.getByText('Unable to load this organization.')).toBeTruthy();
        });

        it('renders an editable Details form for an org:admin on this organization', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            await act(async () => {
                render(
                    <AccountContext.Provider value={adminAccount}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByTestId('organization-details-form')).toHaveAttribute('data-is-editable', 'true');
            expect(screen.getByTestId('organization-members-form')).toHaveAttribute('data-organization-id', 'org-1');
            expect(screen.getByTestId('organization-delete-form')).toBeTruthy();
        });

        it('shows the logo upload form and the current logo preview for an org:admin', async () => {
            mockedAxios.mockResolvedValue({
                data: { data: { ...organization, logo: { id: 'asset-1', fileName: 'acme.png' } } }
            });

            await act(async () => {
                render(
                    <AccountContext.Provider value={adminAccount}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByTestId('organization-logo-form')).toBeTruthy();
            expect(screen.getByAltText('Acme Org Logo')).toHaveAttribute(
                'src',
                `${process.env.NEXT_PUBLIC_API_URL}/asset/asset-1`
            );
            expect(screen.getByAltText('Acme Org Logo')).toHaveClass('border', 'border-greenDarkest');
        });

        it('falls back to the default logo in the preview when the organization has none', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            await act(async () => {
                render(
                    <AccountContext.Provider value={adminAccount}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByAltText('Acme Org Logo')).toHaveAttribute('src', '/img/logo/logo-horizontal-black.png');
        });

        it('shows only the preview, with no upload form, for a non-admin', async () => {
            mockedAxios.mockResolvedValue({
                data: { data: { ...organization, logo: { id: 'asset-1', fileName: 'acme.png' } } }
            });

            await act(async () => {
                render(
                    <AccountContext.Provider value={nonAdminAccount}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });

            expect(screen.queryByTestId('organization-logo-form')).toBeNull();
            expect(screen.getByAltText('Acme Org Logo')).toBeTruthy();
        });

        it('renders a read-only Details form and gated Members/Delete tabs for a non-admin', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            await act(async () => {
                render(
                    <AccountContext.Provider value={nonAdminAccount}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByTestId('organization-details-form')).toHaveAttribute('data-is-editable', 'false');
            expect(screen.queryByTestId('organization-members-form')).toBeNull();
            expect(screen.queryByTestId('organization-delete-form')).toBeNull();
            expect(screen.getByText('Only an organization admin can view members.')).toBeTruthy();
            expect(screen.getByText('Only an organization admin can delete this organization.')).toBeTruthy();
        });
    });

    describe('a deactivated organization', () => {
        async function renderAs(account: object) {
            mockedAxios.mockResolvedValue({ data: { data: { ...organization, isActive: false } } });

            await act(async () => {
                render(
                    <AccountContext.Provider value={account as any}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });
        }

        it('is shown to its admin as read only', async () => {
            await renderAs(adminAccount);

            expect(screen.getByText('This organization is deactivated, so it is read only.')).toBeTruthy();
            expect(screen.getByTestId('organization-details-form')).toHaveAttribute('data-is-editable', 'false');
            expect(screen.queryByTestId('organization-logo-form')).toBeNull();
            expect(screen.getByTestId('organization-members-form')).toHaveAttribute('data-is-read-only', 'true');
            expect(screen.queryByTestId('organization-delete-form')).toBeNull();
            expect(screen.getByText('This organization is already deactivated.')).toBeTruthy();
        });

        it('can still be edited by platform staff who are its admin', async () => {
            await renderAs({ ...adminAccount, role: 'platform:admin' });

            expect(screen.getByText('This organization is deactivated.')).toBeTruthy();
            expect(screen.getByTestId('organization-details-form')).toHaveAttribute('data-is-editable', 'true');
            expect(screen.getByTestId('organization-logo-form')).toBeTruthy();
            expect(screen.queryByTestId('organization-delete-form')).toBeNull();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the details form is submitted', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            await act(async () => {
                render(
                    <AccountContext.Provider value={adminAccount}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            mockedAxios.mockResolvedValue({ data: { data: organization } });

            await act(async () => {
                render(
                    <AccountContext.Provider value={adminAccount}>
                        <OrganizationSinglePage router={buildRouter()} />
                    </AccountContext.Provider>
                );
            });

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('Response Received'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
