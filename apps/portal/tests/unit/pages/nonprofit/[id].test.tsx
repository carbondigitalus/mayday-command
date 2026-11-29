// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import NonProfitSinglePage, { getStaticPaths, getStaticProps } from '@/pages/nonprofit/[id]';

jest.mock('axios');

const mockedAxios = axios as unknown as jest.Mock;

const uploadsURL = 'https://storage.example.test/images';
const widgetURL = 'https://storage.example.test/widgets';
process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = uploadsURL;
process.env.NEXT_PUBLIC_STORAGE_URL_WIDGET = widgetURL;

jest.mock('@heroui/react', () => ({
    Button: ({ children, ...props }: any) => {
        // `as` selects the rendered element in HeroUI; this stub always renders a <button>
        const domProps = { ...props };
        delete domProps.as;

        return <button {...domProps}>{children}</button>;
    },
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
    Link: ({ children, href }: any) => <a href={href}>{children}</a>,
    Switch: ({ isSelected }: any) => <div data-testid='switch' data-selected={isSelected} />,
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
    NonProfitContactForm: makeFormMock('nonprofit-contact-form'),
    NonProfitCoverImageForm: makeFormMock('nonprofit-cover-image-form'),
    NonProfitDeleteForm: makeFormMock('nonprofit-delete-form'),
    NonProfitDetailsForm: makeFormMock('nonprofit-details-form'),
    NonProfitLogoForm: makeFormMock('nonprofit-logo-form'),
    NonProfitSEOForm: makeFormMock('nonprofit-seo-form'),
    NonProfitServicesForm: makeFormMock('nonprofit-services-form'),
    NonProfitSocialForm: makeFormMock('nonprofit-social-form'),
    NonProfitStatusForm: makeFormMock('nonprofit-status-form')
}));

const mockNonProfit = {
    id: 'nonprofit-1',
    name: 'Acme Veteran NonProfit',
    slug: 'acme-veteran-nonprofit',
    coverImage: null,
    logo: null,
    isFeatured: false
};

describe('getStaticProps', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('returns the nonprofit, categories, countries, and NAICS codes on success', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/nonprofit/widget/')) {
                return Promise.resolve({ data: { data: mockNonProfit } });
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

        const result = await getStaticProps({ params: { id: 'nonprofit-1' } });

        expect(result).toEqual({
            props: {
                nonprofit: mockNonProfit,
                categories: [{ id: 'c1', name: 'Category 1', slug: 'cat-1' }],
                countries: [{ id: 'us', name: 'United States' }],
                naicsCodes: [{ code: '111', title: 'Farming' }]
            }
        });
    });

    it('falls back to empty arrays when the category, country, and NAICS code lookups fail', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/nonprofit/widget/')) {
                return Promise.resolve({ data: { data: mockNonProfit } });
            }
            return Promise.reject(new Error('lookup failed'));
        });

        const result = await getStaticProps({ params: { id: 'nonprofit-1' } });

        expect(result).toEqual({
            props: {
                nonprofit: mockNonProfit,
                categories: [],
                countries: [],
                naicsCodes: []
            }
        });
    });

    it('redirects to the archive and returns a null nonprofit when the widget lookup fails', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/nonprofit/widget/')) {
                return Promise.reject(new Error('Not Found'));
            }
            return Promise.resolve({ data: { data: [] } });
        });

        const result = await getStaticProps({ params: { id: 'missing' } });

        expect(result.props.nonprofit).toBeNull();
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

    it('maps the nonprofit list to static paths with fallback disabled', async () => {
        mockedAxios.mockResolvedValue({
            data: { data: [{ id: 'nonprofit-1' }, { id: 'nonprofit-2' }] }
        });

        const result = await getStaticPaths();

        expect(result).toEqual({
            paths: [{ params: { id: 'nonprofit-1' } }, { params: { id: 'nonprofit-2' } }],
            fallback: false
        });
    });

    it('returns an empty path list when the nonprofit lookup fails', async () => {
        mockedAxios.mockRejectedValue(new Error('network error'));

        const result = await getStaticPaths();

        expect(result).toEqual({ paths: [], fallback: false });
    });
});

describe('NonProfitSinglePage', () => {
    const defaultProps = {
        nonprofit: mockNonProfit,
        categories: [],
        countries: [],
        naicsCodes: []
    };

    describe('render', () => {
        it('renders the portal template with the NonProfit title', () => {
            render(<NonProfitSinglePage {...defaultProps} />);

            expect(screen.getByTestId('portal-template')).toHaveAttribute(
                'data-page-title',
                'NonProfit - Acme Veteran NonProfit'
            );
        });

        it('renders every nonprofit form tab', () => {
            render(<NonProfitSinglePage {...defaultProps} />);

            expect(screen.getByTestId('nonprofit-details-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-contact-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-cover-image-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-logo-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-services-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-seo-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-social-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-status-form')).toBeTruthy();
            expect(screen.getByTestId('nonprofit-delete-form')).toBeTruthy();
        });

        it('shows each website widget as a code block with a Copy button, linking to the listing over https', () => {
            const { container } = render(<NonProfitSinglePage {...defaultProps} />);

            expect(screen.getAllByRole('button', { name: /^Copy .* logo widget code$/ })).toHaveLength(4);
            expect(container.querySelectorAll('pre > code')).toHaveLength(4);

            container.querySelectorAll('pre > code').forEach((code) => {
                expect(code.textContent).toContain('href="https://veterandb.com/nonprofit/');
                expect(code.textContent).not.toContain('https:veterandb');
            });
        });

        it('shows the Light and White logo widgets in the inverse style, since they sit on dark green', () => {
            render(<NonProfitSinglePage {...defaultProps} />);

            ['Light', 'White'].forEach((color) => {
                expect(screen.getByLabelText(`${color} logo widget code`)).toHaveClass('bg-sandLight');
            });
            ['Black', 'Dark'].forEach((color) => {
                expect(screen.getByLabelText(`${color} logo widget code`)).toHaveClass('bg-greenDarkest');
            });
        });

        it('does not render the spinner by default', () => {
            render(<NonProfitSinglePage {...defaultProps} />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('uses the default cover and logo images when none are set', () => {
            render(<NonProfitSinglePage {...defaultProps} />);

            expect(screen.getByAltText('Acme Veteran NonProfit Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran NonProfit Logo')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-logo.png`
            );
        });

        it('builds the widget logo previews from the widget storage URL', () => {
            render(<NonProfitSinglePage {...defaultProps} />);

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
                <NonProfitSinglePage
                    {...defaultProps}
                    nonprofit={{
                        ...mockNonProfit,
                        coverImage: 'cover.jpg',
                        logo: 'logo.jpg'
                    }}
                />
            );

            expect(screen.getByAltText('Acme Veteran NonProfit Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran NonProfit Logo')).toHaveAttribute('src', `${uploadsURL}/logo.jpg`);
        });

        it('shows the featured indicator as "Yes! 😎" when the nonprofit is featured', () => {
            render(<NonProfitSinglePage {...defaultProps} nonprofit={{ ...mockNonProfit, isFeatured: true }} />);

            expect(screen.getByText('Yes! 😎')).toBeTruthy();
        });

        it('shows the featured indicator as "No. 😭" when the nonprofit is not featured', () => {
            render(<NonProfitSinglePage {...defaultProps} nonprofit={{ ...mockNonProfit, isFeatured: false }} />);

            expect(screen.getByText('No. 😭')).toBeTruthy();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when a form is submitted', async () => {
            render(<NonProfitSinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('nonprofit-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<NonProfitSinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('nonprofit-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('nonprofit-details-form-response'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
