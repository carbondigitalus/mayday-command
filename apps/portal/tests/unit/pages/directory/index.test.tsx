// NPM Modules
import { act, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import DirectoryArchivePage from '@/pages/directory/index';
import OrganizationContext from '@/utils/context/organization.context';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    Card: ({ children, ...props }: any) => (
        <div data-testid='card' {...props}>
            {children}
        </div>
    ),
    CardHeader: ({ children, ...props }: any) => (
        <div data-testid='card-header' {...props}>
            {children}
        </div>
    ),
    CardBody: ({ children, ...props }: any) => (
        <div data-testid='card-body' {...props}>
            {children}
        </div>
    ),
    Image: ({ alt, src }: any) => <img alt={alt} src={src} />,
    Link: ({ children, href }: any) => <a href={href}>{children}</a>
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

const organization = { id: 'org-1', name: 'Acme Org' };

function renderWithOrganization(
    value: {
        organization: any;
        organizationList: any[];
        openCreateOrganizationModal: any;
    } = {
        organization,
        organizationList: [organization],
        openCreateOrganizationModal: jest.fn()
    }
) {
    return render(
        <OrganizationContext.Provider value={value}>
            <DirectoryArchivePage />
        </OrganizationContext.Provider>
    );
}

describe('DirectoryArchivePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = 'https://cdn.veterandb.com';
    });

    it('renders the portal template with the Directory title', async () => {
        mockedAxios.mockResolvedValue({ data: { data: [] } });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Directory');
        expect(screen.getByText('Add Directory')).toHaveAttribute('href', '/directory/create');
    });

    it('fetches directory listings scoped to the selected organization', async () => {
        mockedAxios.mockResolvedValue({ data: { data: [] } });

        await act(async () => {
            renderWithOrganization();
        });

        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/organization/org-1`,
            withCredentials: true
        });
    });

    it('does not fetch when there is no selected organization', async () => {
        await act(async () => {
            renderWithOrganization({
                organization: null,
                organizationList: [],
                openCreateOrganizationModal: jest.fn()
            });
        });

        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('renders a card for each directory listing returned for the organization', async () => {
        mockedAxios.mockResolvedValue({
            data: {
                data: [
                    { id: 'd1', name: 'Directory One', logo: 'logo-one.png' },
                    { id: 'd2', name: 'Directory Two', logo: null }
                ]
            }
        });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByText('Directory One')).toBeTruthy();
        expect(screen.getByText('Directory Two')).toBeTruthy();

        const links = screen
            .getAllByRole('link')
            .filter((link) => link.getAttribute('href')?.startsWith('/directory/'));
        expect(links.some((link) => link.getAttribute('href') === '/directory/d1')).toBe(true);
        expect(links.some((link) => link.getAttribute('href') === '/directory/d2')).toBe(true);
    });

    it('uses the uploaded logo when present', async () => {
        mockedAxios.mockResolvedValue({
            data: {
                data: [{ id: 'd1', name: 'Directory One', logo: 'logo-one.png' }]
            }
        });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByAltText('Directory One')).toHaveAttribute('src', 'https://cdn.veterandb.com/logo-one.png');
    });

    it('falls back to the default cover image when the logo is null', async () => {
        mockedAxios.mockResolvedValue({
            data: { data: [{ id: 'd1', name: 'Directory One', logo: null }] }
        });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByAltText('Directory One')).toHaveAttribute(
            'src',
            'https://cdn.veterandb.com/default-cover.jpg'
        );
    });

    it('renders nothing extra when the fetch fails', async () => {
        mockedAxios.mockRejectedValue(new Error('Network Error'));

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByTestId('portal-template')).toBeTruthy();
    });
});
