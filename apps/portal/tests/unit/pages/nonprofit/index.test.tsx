// NPM Modules
import { act, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import NonProfitArchivePage from '@/pages/nonprofit/index';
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
            <NonProfitArchivePage />
        </OrganizationContext.Provider>
    );
}

describe('NonProfitArchivePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = 'https://cdn.veterandb.com';
    });

    it('renders the portal template with the NonProfit title', async () => {
        mockedAxios.mockResolvedValue({ data: { data: [] } });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'NonProfit');
        expect(screen.getByText('Add NonProfit')).toHaveAttribute('href', '/nonprofit/create');
    });

    it('fetches nonprofits scoped to the selected organization', async () => {
        mockedAxios.mockResolvedValue({ data: { data: [] } });

        await act(async () => {
            renderWithOrganization();
        });

        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/nonprofit/organization/org-1`,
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

    it('renders a card for each nonprofit returned for the organization', async () => {
        mockedAxios.mockResolvedValue({
            data: {
                data: [
                    { id: 'n1', name: 'NonProfit One', logo: 'logo-one.png' },
                    { id: 'n2', name: 'NonProfit Two', logo: null }
                ]
            }
        });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByText('NonProfit One')).toBeTruthy();
        expect(screen.getByText('NonProfit Two')).toBeTruthy();

        const links = screen
            .getAllByRole('link')
            .filter((link) => link.getAttribute('href')?.startsWith('/nonprofit/'));
        expect(links.some((link) => link.getAttribute('href') === '/nonprofit/n1')).toBe(true);
        expect(links.some((link) => link.getAttribute('href') === '/nonprofit/n2')).toBe(true);
    });

    it('uses the uploaded logo when present', async () => {
        mockedAxios.mockResolvedValue({
            data: {
                data: [{ id: 'n1', name: 'NonProfit One', logo: 'logo-one.png' }]
            }
        });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByAltText('NonProfit One')).toHaveAttribute('src', 'https://cdn.veterandb.com/logo-one.png');
    });

    it('falls back to the default cover image when the logo is null', async () => {
        mockedAxios.mockResolvedValue({
            data: { data: [{ id: 'n1', name: 'NonProfit One', logo: null }] }
        });

        await act(async () => {
            renderWithOrganization();
        });

        expect(screen.getByAltText('NonProfit One')).toHaveAttribute(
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
