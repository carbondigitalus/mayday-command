// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import BusinessSinglePage, { getStaticPaths, getStaticProps } from '@/pages/business/[id]';

jest.mock('axios');

const mockedAxios = axios as unknown as jest.Mock;

const uploadsURL = 'https://storage.example.test/images';
const widgetURL = 'https://storage.example.test/widgets';
process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = uploadsURL;
process.env.NEXT_PUBLIC_STORAGE_URL_WIDGET = widgetURL;

jest.mock('@heroui/react', () => ({
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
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
    Switch: ({ children, defaultSelected }: any) => (
        <div data-testid='switch' data-selected={defaultSelected}>
            {children}
        </div>
    ),
    Tab: ({ children, title }: any) => (
        <div data-testid={`tab-${title}`}>
            <span>{title}</span>
            {children}
        </div>
    )
}));

// The URL-driven tabs are tested on their own; here they only need to render the page's tabs.
jest.mock('components/molecules/url-tabs.molecule', () => ({
    __esModule: true,
    default: ({ children }: any) => <div data-testid='tabs'>{children}</div>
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

function makeFormMock(testId: string) {
    return function MockForm(props: { onFormSubmit?: () => void; onFormResponseReceived?: () => void }) {
        return (
            <div data-testid={testId}>
                {props.onFormSubmit && <button onClick={props.onFormSubmit}>{`${testId}-submit`}</button>}
                {props.onFormResponseReceived && (
                    <button onClick={props.onFormResponseReceived}>{`${testId}-response`}</button>
                )}
            </div>
        );
    };
}

jest.mock('components/molecules/forms', () => ({
    BusinessContactForm: makeFormMock('business-contact-form'),
    BusinessCoverImageForm: makeFormMock('business-cover-image-form'),
    BusinessDeleteForm: makeFormMock('business-delete-form'),
    BusinessDetailsForm: makeFormMock('business-details-form'),
    BusinessLogoForm: makeFormMock('business-logo-form'),
    BusinessSEOForm: makeFormMock('business-seo-form'),
    BusinessServicesForm: makeFormMock('business-services-form'),
    BusinessSocialForm: makeFormMock('business-social-form'),
    BusinessStatusForm: makeFormMock('business-status-form')
}));

const mockBusiness = {
    id: 'business-1',
    name: 'Acme Veteran Co',
    slug: 'acme-veteran-co',
    coverImage: null,
    logo: null,
    isFeatured: false
};

describe('getStaticProps', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        // jsdom does not implement real navigation; it logs a virtual-console
        // error when `window.location.assign` is invoked. Silence it so the
        // "not found" redirect branch can be exercised without noisy output.
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('returns business, categories, countries, and NAICS codes on success', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/business/widget/')) {
                return Promise.resolve({ data: { data: mockBusiness } });
            }
            if (url.includes('/business-category/all')) {
                return Promise.resolve({
                    data: {
                        data: [{ id: 'c1', name: 'Category 1', slug: 'cat-1' }]
                    }
                });
            }
            if (url.includes('/country/all')) {
                return Promise.resolve({
                    data: { data: [{ id: 'us', name: 'United States' }] }
                });
            }
            if (url.includes('/naics-codes/all')) {
                return Promise.resolve({
                    data: { data: [{ code: '111', title: 'Farming' }] }
                });
            }
            return Promise.resolve({ data: { data: [] } });
        });

        const result = await getStaticProps({ params: { id: 'business-1' } });

        expect(result).toEqual({
            props: {
                business: mockBusiness,
                categories: [{ id: 'c1', name: 'Category 1', slug: 'cat-1' }],
                countries: [{ id: 'us', name: 'United States' }],
                naicsCodes: [{ code: '111', title: 'Farming' }]
            }
        });
    });

    it('falls back to empty arrays when the category, country, and NAICS code lookups fail', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/business/widget/')) {
                return Promise.resolve({ data: { data: mockBusiness } });
            }
            return Promise.reject(new Error('lookup failed'));
        });

        const result = await getStaticProps({ params: { id: 'business-1' } });

        expect(result).toEqual({
            props: {
                business: mockBusiness,
                categories: [],
                countries: [],
                naicsCodes: []
            }
        });
    });

    it('redirects to the archive and returns a null business when the widget lookup fails', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/business/widget/')) {
                return Promise.reject(new Error('Not Found'));
            }
            return Promise.resolve({ data: { data: [] } });
        });

        const result = await getStaticProps({ params: { id: 'missing' } });

        expect(result.props.business).toBeNull();
        expect(result.props.categories).toEqual([]);
        expect(result.props.countries).toEqual([]);
        expect(result.props.naicsCodes).toEqual([]);
    });
});

describe('getStaticPaths', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('maps the business list to static paths with fallback disabled', async () => {
        mockedAxios.mockResolvedValue({
            data: { data: [{ id: 'business-1' }, { id: 'business-2' }] }
        });

        const result = await getStaticPaths();

        expect(result).toEqual({
            paths: [{ params: { id: 'business-1' } }, { params: { id: 'business-2' } }],
            fallback: false
        });
    });

    it('returns an empty path list when the business lookup fails', async () => {
        mockedAxios.mockRejectedValue(new Error('network error'));

        const result = await getStaticPaths();

        expect(result).toEqual({ paths: [], fallback: false });
    });
});

describe('BusinessSinglePage', () => {
    const defaultProps = {
        business: mockBusiness,
        categories: [],
        countries: [],
        naicsCodes: []
    };

    describe('render', () => {
        it('renders the portal template with the Business title', () => {
            render(<BusinessSinglePage {...defaultProps} />);

            expect(screen.getByTestId('portal-template')).toHaveAttribute(
                'data-page-title',
                'Business - Acme Veteran Co'
            );
        });

        it('renders every business form tab', () => {
            render(<BusinessSinglePage {...defaultProps} />);

            expect(screen.getByTestId('business-details-form')).toBeTruthy();
            expect(screen.getByTestId('business-contact-form')).toBeTruthy();
            expect(screen.getByTestId('business-cover-image-form')).toBeTruthy();
            expect(screen.getByTestId('business-logo-form')).toBeTruthy();
            expect(screen.getByTestId('business-services-form')).toBeTruthy();
            expect(screen.getByTestId('business-seo-form')).toBeTruthy();
            expect(screen.getByTestId('business-social-form')).toBeTruthy();
            expect(screen.getByTestId('business-status-form')).toBeTruthy();
            expect(screen.getByTestId('business-delete-form')).toBeTruthy();
        });

        it('shows each website widget as a code block with a Copy button, linking to the listing over https', () => {
            const { container } = render(<BusinessSinglePage {...defaultProps} />);

            expect(screen.getAllByRole('button', { name: /^Copy .* logo widget code$/ })).toHaveLength(4);
            expect(container.querySelectorAll('pre > code')).toHaveLength(4);

            container.querySelectorAll('pre > code').forEach((code) => {
                expect(code.textContent).toContain('href="https://veterandb.com/business/');
                expect(code.textContent).not.toContain('https:veterandb');
            });
        });

        it('does not render the spinner by default', () => {
            render(<BusinessSinglePage {...defaultProps} />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('uses the default cover and logo images when none are set', () => {
            render(<BusinessSinglePage {...defaultProps} />);

            expect(screen.getByAltText('Acme Veteran Co Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran Co Logo')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-logo.png`
            );
        });

        it('builds the widget logo previews from the widget storage URL', () => {
            render(<BusinessSinglePage {...defaultProps} />);

            for (const variant of ['black', 'dark', 'light', 'white']) {
                const label = `${variant[0].toUpperCase()}${variant.slice(1)}`;
                expect(screen.getByAltText(`VeteranDB ${label} Logo`)).toHaveAttribute(
                    'src',
                    `${widgetURL}/logo-horizontal-${variant}.png`
                );
            }
        });

        it('uses the uploaded cover and logo images when present', () => {
            render(
                <BusinessSinglePage
                    {...defaultProps}
                    business={{
                        ...mockBusiness,
                        coverImage: 'cover.jpg',
                        logo: 'logo.jpg'
                    }}
                />
            );

            expect(screen.getByAltText('Acme Veteran Co Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran Co Logo')).toHaveAttribute('src', `${uploadsURL}/logo.jpg`);
        });

        it('shows the featured indicator as "Yes! 😎" when the business is featured', () => {
            render(<BusinessSinglePage {...defaultProps} business={{ ...mockBusiness, isFeatured: true }} />);

            expect(screen.getByText('Yes! 😎')).toBeTruthy();
        });

        it('shows the featured indicator as "No. 😭" when the business is not featured', () => {
            render(<BusinessSinglePage {...defaultProps} business={{ ...mockBusiness, isFeatured: false }} />);

            expect(screen.getByText('No. 😭')).toBeTruthy();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when a form is submitted', async () => {
            render(<BusinessSinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('business-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<BusinessSinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('business-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('business-details-form-response'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
