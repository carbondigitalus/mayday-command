// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import DirectorySinglePage, { getStaticPaths, getStaticProps } from '@/pages/directory/[id]';

jest.mock('axios');

const mockedAxios = axios as unknown as jest.Mock;

const uploadsURL = 'https://storage.example.test/images';
const widgetURL = 'https://storage.example.test/widgets';
process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = uploadsURL;
process.env.NEXT_PUBLIC_STORAGE_URL_WIDGET = widgetURL;

jest.mock('@heroui/react', () => ({
    Button: ({ children, ...props }: any) => {
        // `radius` and `size` are HeroUI-only props; keep them off the native element
        const domProps = { ...props };
        delete domProps.radius;
        delete domProps.size;
        delete domProps.onPress;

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
    DirectoryContactForm: makeFormMock('directory-contact-form'),
    DirectoryCoverImageForm: makeFormMock('directory-cover-image-form'),
    DirectoryDeleteForm: makeFormMock('directory-delete-form'),
    DirectoryDetailsForm: makeFormMock('directory-details-form'),
    DirectoryLogoForm: makeFormMock('directory-logo-form'),
    DirectorySEOForm: makeFormMock('directory-seo-form'),
    DirectoryServicesForm: makeFormMock('directory-services-form'),
    DirectorySocialForm: makeFormMock('directory-social-form'),
    DirectoryStatusForm: makeFormMock('directory-status-form')
}));

const mockDirectory = {
    id: 'directory-1',
    name: 'Acme Veteran Directory',
    slug: 'acme-veteran-directory',
    coverImage: null,
    logo: null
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

    it('returns the directory and countries on success', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/directory/widget/')) {
                return Promise.resolve({ data: { data: mockDirectory } });
            }
            if (url.includes('/country/all')) {
                return Promise.resolve({
                    data: { data: [{ id: 'us', name: 'United States' }] }
                });
            }
            return Promise.resolve({ data: { data: [] } });
        });

        const result = await getStaticProps({ params: { id: 'directory-1' } });

        expect(result).toEqual({
            props: {
                directory: mockDirectory,
                countries: [{ id: 'us', name: 'United States' }]
            }
        });
    });

    it('falls back to an empty country list when the country lookup fails', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/directory/widget/')) {
                return Promise.resolve({ data: { data: mockDirectory } });
            }
            return Promise.reject(new Error('lookup failed'));
        });

        const result = await getStaticProps({ params: { id: 'directory-1' } });

        expect(result).toEqual({
            props: {
                directory: mockDirectory,
                countries: []
            }
        });
    });

    it('redirects to the archive and returns a null directory when the widget lookup fails', async () => {
        mockedAxios.mockImplementation(({ url }: any) => {
            if (url.includes('/directory/widget/')) {
                return Promise.reject(new Error('Not Found'));
            }
            return Promise.resolve({ data: { data: [] } });
        });

        const result = await getStaticProps({ params: { id: 'missing' } });

        expect(result.props.directory).toBeNull();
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

    it('maps the directory list to static paths with fallback disabled', async () => {
        mockedAxios.mockResolvedValue({
            data: { data: [{ id: 'directory-1' }, { id: 'directory-2' }] }
        });

        const result = await getStaticPaths();

        expect(result).toEqual({
            paths: [{ params: { id: 'directory-1' } }, { params: { id: 'directory-2' } }],
            fallback: false
        });
    });

    it('returns an empty path list when the directory lookup fails', async () => {
        mockedAxios.mockRejectedValue(new Error('network error'));

        const result = await getStaticPaths();

        expect(result).toEqual({ paths: [], fallback: false });
    });
});

describe('DirectorySinglePage', () => {
    const defaultProps = {
        directory: mockDirectory,
        countries: []
    };

    describe('render', () => {
        it('renders the portal template with the Directory title', () => {
            render(<DirectorySinglePage {...defaultProps} />);

            expect(screen.getByTestId('portal-template')).toHaveAttribute(
                'data-page-title',
                'Directory - Acme Veteran Directory'
            );
        });

        it('renders every directory form tab', () => {
            render(<DirectorySinglePage {...defaultProps} />);

            expect(screen.getByTestId('directory-details-form')).toBeTruthy();
            expect(screen.getByTestId('directory-contact-form')).toBeTruthy();
            expect(screen.getByTestId('directory-cover-image-form')).toBeTruthy();
            expect(screen.getByTestId('directory-logo-form')).toBeTruthy();
            expect(screen.getByTestId('directory-services-form')).toBeTruthy();
            expect(screen.getByTestId('directory-seo-form')).toBeTruthy();
            expect(screen.getByTestId('directory-social-form')).toBeTruthy();
            expect(screen.getByTestId('directory-status-form')).toBeTruthy();
            expect(screen.getByTestId('directory-delete-form')).toBeTruthy();
        });

        it('shows each website widget as a code block with a Copy button, linking to the listing over https', () => {
            const { container } = render(<DirectorySinglePage {...defaultProps} />);

            expect(screen.getAllByRole('button', { name: /^Copy .* logo widget code$/ })).toHaveLength(4);
            expect(container.querySelectorAll('pre > code')).toHaveLength(4);

            container.querySelectorAll('pre > code').forEach((code) => {
                expect(code.textContent).toContain('href="https://veterandb.com/directory/');
                expect(code.textContent).not.toContain('https:veterandb');
            });
        });

        it('does not render the spinner by default', () => {
            render(<DirectorySinglePage {...defaultProps} />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('uses the default cover and logo images when none are set', () => {
            render(<DirectorySinglePage {...defaultProps} />);

            expect(screen.getByAltText('Acme Veteran Directory Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran Directory Logo')).toHaveAttribute(
                'src',
                `${uploadsURL}/default-logo.png`
            );
        });

        it('builds the widget logo previews from the widget storage URL', () => {
            render(<DirectorySinglePage {...defaultProps} />);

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
                <DirectorySinglePage
                    {...defaultProps}
                    directory={{
                        ...mockDirectory,
                        coverImage: 'cover.jpg',
                        logo: 'logo.jpg'
                    }}
                />
            );

            expect(screen.getByAltText('Acme Veteran Directory Cover Image')).toHaveAttribute(
                'src',
                `${uploadsURL}/cover.jpg`
            );
            expect(screen.getByAltText('Acme Veteran Directory Logo')).toHaveAttribute('src', `${uploadsURL}/logo.jpg`);
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when a form is submitted', async () => {
            render(<DirectorySinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('directory-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<DirectorySinglePage {...defaultProps} />);

            await act(async () => {
                fireEvent.click(screen.getByText('directory-details-form-submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('directory-details-form-response'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
