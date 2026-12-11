// NPM Modules
import { act, render, screen } from '@testing-library/react';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AdminTemplate from '@/components/templates/admin.template';

/** Stands in for `axios`, which the frame calls to load the account. */
const mockAxios = jest.fn();

/** Stands in for `Router.replace`. */
const mockReplace = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: jest.fn(), replace: (...args: unknown[]) => mockReplace(...args) }
}));

jest.mock('typescript-cookie', () => ({ getCookie: jest.fn(), setCookie: jest.fn() }), { virtual: true });

jest.mock('@heroui/react', () => {
    /** Renders only its children. */
    const Box = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;

    return {
        Accordion: Box,
        AccordionItem: Box,
        Avatar: Box,
        AvatarIcon: Box,
        Chip: Box,
        Dropdown: Box,
        DropdownItem: Box,
        DropdownMenu: Box,
        DropdownTrigger: Box,
        Link: ({ children, href }: { children?: React.ReactNode; href?: string }) => <a href={href}>{children}</a>,
        Navbar: Box,
        NavbarBrand: Box,
        NavbarContent: Box
    };
});

jest.mock('components/organisms', () => ({ OnboardingModal: () => null }));

/** Renders an admin page for an account holding `role`, and lets the account load. */
async function renderAs(role?: AccountRole) {
    mockAxios.mockResolvedValue({
        data: {
            data: {
                firstName: 'Jane',
                id: 'account-1',
                lastName: 'Doe',
                membershipList: [
                    {
                        organization: { id: 'organization-1', name: 'Example Organization' },
                        role: AccountRole.OrganizationMember
                    }
                ],
                role,
                verifications: { email: { status: 'verified' } }
            }
        }
    });

    await act(async () => {
        render(
            <AdminTemplate pageTitle='Account Administration'>
                <div data-testid='page-content' />
            </AdminTemplate>
        );
    });
}

describe('AdminTemplate', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('frames the page for a platform admin with the admin label and sidebar', async () => {
        await renderAs(AccountRole.PlatformAdmin);

        expect(screen.getByTestId('page-content')).toBeTruthy();
        expect(screen.getByText('Admin')).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Back to App' }).getAttribute('href')).toBe('/');
        expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull();
        expect(mockReplace).not.toHaveBeenCalled();
    });

    it('leaves out the organization switcher', async () => {
        await renderAs(AccountRole.PlatformAdmin);

        expect(screen.queryByText('Example Organization')).toBeNull();
    });

    it.each([undefined, AccountRole.OrganizationAdmin, AccountRole.OrganizationMember, AccountRole.PlatformAgent])(
        'sends the role %s to the dashboard without showing the page',
        async (role) => {
            await renderAs(role);

            expect(mockReplace).toHaveBeenCalledWith('/');
            expect(screen.queryByTestId('page-content')).toBeNull();
        }
    );
});
