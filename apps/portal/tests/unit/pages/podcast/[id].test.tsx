// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import PodcastSinglePage, { getStaticPaths, getStaticProps } from '@/pages/podcast/[id]';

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
    PodcastContactForm: makeFormMock('podcast-contact-form'),
    PodcastCoverImageForm: makeFormMock('podcast-cover-image-form'),
    PodcastDeleteForm: makeFormMock('podcast-delete-form'),
    PodcastDetailsForm: makeFormMock('podcast-details-form'),
    PodcastLogoForm: makeFormMock('podcast-logo-form'),
    PodcastSEOForm: makeFormMock('podcast-seo-form'),
    PodcastSocialForm: makeFormMock('podcast-social-form'),
    PodcastStatusForm: makeFormMock('podcast-status-form')
}));

const mockPodcast = {
    id: 'podcast-1',
    name: 'Acme Veteran Podcast',
    slug: 'acme-veteran-podcast',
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

    it('returns the podcast and countries on success', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/podcast/widget/')) {
                return Promise.resolve({ data: { data: mockPodcast } });
            }
            if (url.includes('/country/all')) {
                return Promise.resolve({
                    data: { data: [{ id: 'us', name: 'United States' }] }
                });
            }
            return Promise.resolve({ data: { data: [] } });
        });

        const result = await getStaticProps({ params: { id: 'podcast-1' } });

        expect(result).toEqual({
            props: {
                podcast: mockPodcast,
                countries: [{ id: 'us', name: 'United States' }]
            }
        });
    });

    it('falls back to an empty country list when the country lookup fails', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/podcast/widget/')) {
                return Promise.resolve({ data: { data: mockPodcast } });
            }
            return Promise.reject(new Error('lookup failed'));
        });

        const result = await getStaticProps({ params: { id: 'podcast-1' } });

        expect(result).toEqual({
            props: {
                podcast: mockPodcast,
                countries: []
            }
        });
    });

    it('redirects to the archive and returns a null podcast when the widget lookup fails', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/podcast/widget/')) {
                return Promise.reject(new Error('Not Found'));
            }
            return Promise.resolve({ data: { data: [] } });
        });

        const result = await getStaticProps({ params: { id: 'missing' } });

        expect(result.props.podcast).toBeNull();
        expect(result.props.countries).toEqual([]);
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

    it('maps the podcast list to static paths with fallback disabled', async () => {
        mockedAxios.mockResolvedValue({
            data: { data: [{ id: 'podcast-1' }, { id: 'podcast-2' }] }
        });

        const result = await getStaticPaths();

        expect(result).toEqual({
            paths: [{ params: { id: 'podcast-1' } }, { params: { id: 'podcast-2' } }],
            fallback: false
        });
    });

    it('returns an empty path list when the podcast lookup fails', async () => {
        mockedAxios.mockRejectedValue(new Error('network error'));

        const result = await getStaticPaths();

        expect(result).toEqual({ paths: [], fallback: false });
    });
});

describe('PodcastSinglePage', () => {
    const defaultProps = {
        podcast: mockPodcast,
        countries: []
    };

    describe('render', () => {
        it('renders the portal template with the Podcast title, including the podcast name', () => {
            render(<PodcastSinglePage {...defaultProps} />);

            expect(screen.getByTestId('portal-template')).toHaveAttribute(
                'data-page-title',
                'Podcast - Acme Veteran Podcast'
            );
        });

        it('renders every podcast form tab', () => {
            render(<PodcastSinglePage {...defaultProps} />);

            expect(screen.getByTestId('podcast-details-form')).toBeTruthy();
            expect(screen.getByTestId('podcast-contact-form')).toBeTruthy();
            expect(screen.getByTestId('podcast-cover-image-form')).toBeTruthy();
            expect(screen.getByTestId('podcast-logo-form')).toBeTruthy();
            expect(screen.getByTestId('podcast-seo-form')).toBeTruthy();
            expect(screen.getByTestId('podcast-social-form')).toBeTruthy();
            expect(screen.getByTestId('podcast-status-form')).toBeTruthy();
            expect(screen.getByTestId('podcast-delete-form')).toBeTruthy();
        });

        it('shows each website widget as a code block with a Copy button, linking to the listing over https', () => {
            const { container } = render(<PodcastSinglePage {...defaultProps} />);

            expect(screen.getAllByRole('button', { name: /^Copy .* logo widget code$/ })).toHaveLength(4);
            expect(container.querySelectorAll('pre > code')).toHaveLength(4);

            container.querySelectorAll('pre > code').forEach((code) => {
                expect(code.textContent).toContain('href="https://veterandb.com/podcast/');
                expect(code.textContent).not.toContain('https:veterandb');
            });
        });

        it('shows the Light and White logo widgets in the inverse style, since they sit on dark green', () => {
            render(<PodcastSinglePage {...defaultProps} />);

            ['Light', 'White'].forEach((color) => {
                expect(screen.getByLabelText(`${color} logo widget code`)).toHaveClass('bg-sandLight');
            });
            ['Black', 'Dark'].forEach((color) => {
                expect(screen.getByLabelText(`${color} logo widget code`)).toHaveClass('bg-greenDarkest');
            });
        });

        it('does not render the spinner by default', () => {
            render(<PodcastSinglePage {...defaultProps} />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('uses the default cover and logo images when none are set', () => {
            render(<PodcastSinglePage {...defaultProps} />);

            expect(screen.getByAltText('Acme Veteran Podcast Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran Podcast Logo')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-logo.png`
            );
        });

        it('builds the widget logo previews from the widget storage URL', () => {
            render(<PodcastSinglePage {...defaultProps} />);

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
                <PodcastSinglePage
                    {...defaultProps}
                    podcast={{
                        ...mockPodcast,
                        coverImage: 'cover.jpg',
                        logo: 'logo.jpg'
                    }}
                />
            );

            expect(screen.getByAltText('Acme Veteran Podcast Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran Podcast Logo')).toHaveAttribute('src', `${uploadsURL}/logo.jpg`);
        });

        it('shows the featured indicator as "Yes! 😎" when the podcast is featured', () => {
            render(<PodcastSinglePage {...defaultProps} podcast={{ ...mockPodcast, isFeatured: true }} />);

            expect(screen.getByText('Yes! 😎')).toBeTruthy();
        });

        it('shows the featured indicator as "No. 😭" when the podcast is not featured', () => {
            render(<PodcastSinglePage {...defaultProps} podcast={{ ...mockPodcast, isFeatured: false }} />);

            expect(screen.getByText('No. 😭')).toBeTruthy();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when a form is submitted', async () => {
            render(<PodcastSinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('podcast-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<PodcastSinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('podcast-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('podcast-details-form-response'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
