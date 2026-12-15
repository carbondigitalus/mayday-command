// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';

// Custom Modules
import App from '@/pages/_app';

const mockPush = jest.fn();
const mockRouterEvents = {
    on: jest.fn(),
    off: jest.fn()
};

jest.mock('next/router', () => ({
    push: (...args: any[]) => mockPush(...args),
    events: {
        on: (...args: any[]) => mockRouterEvents.on(...args),
        off: (...args: any[]) => mockRouterEvents.off(...args)
    }
}));

jest.mock('@heroui/react', () => ({
    HeroUIProvider: ({ children, navigate }: any) => (
        <div data-testid='heroui-provider'>
            <button onClick={() => navigate('/ticket')} type='button'>
                follow a link
            </button>
            {children}
        </div>
    )
}));

jest.mock('next-seo/pages', () => ({
    generateDefaultSeo: jest.fn(() => null)
}));

jest.mock('components/atoms/spinner.atom', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('../../seo.config', () => ({}), { virtual: true });
jest.mock('assets/style.css', () => ({}), { virtual: true });

const MockComponent = () => <div data-testid='mock-component'>Page Content</div>;

const defaultProps = {
    Component: MockComponent,
    pageProps: {},
    router: {} as any
};

describe('App', () => {
    beforeAll(() => {
        jest.spyOn(global, 'requestAnimationFrame').mockImplementation((callback: FrameRequestCallback) => {
            callback(0);
            return 0;
        });
    });

    beforeEach(() => {
        jest.clearAllMocks();

        const ssrSplash = document.createElement('div');
        ssrSplash.id = 'ssr-splash';
        document.body.appendChild(ssrSplash);
    });

    afterAll(() => {
        jest.restoreAllMocks();
    });

    afterEach(() => {
        document.getElementById('ssr-splash')?.remove();
    });

    describe('render', () => {
        it('renders the HeroUIProvider', async () => {
            await act(async () => {
                render(<App {...defaultProps} />);
            });

            expect(screen.getByTestId('heroui-provider')).toBeTruthy();
        });

        it('renders the page component', async () => {
            await act(async () => {
                render(<App {...defaultProps} />);
            });

            expect(screen.getByTestId('mock-component')).toBeTruthy();
            expect(screen.getByText('Page Content')).toBeTruthy();
        });

        it('renders the spinner during initial load', () => {
            jest.spyOn(global, 'requestAnimationFrame').mockImplementationOnce(() => 0);

            render(<App {...defaultProps} />);

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });

        it('hides the spinner after initial load', async () => {
            await act(async () => {
                render(<App {...defaultProps} />);
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('componentDidMount', () => {
        it('removes the ssr-splash element', async () => {
            expect(document.getElementById('ssr-splash')).toBeTruthy();

            await act(async () => {
                render(<App {...defaultProps} />);
            });

            expect(document.getElementById('ssr-splash')).toBeNull();
        });

        it('registers route change event listeners', async () => {
            await act(async () => {
                render(<App {...defaultProps} />);
            });

            expect(mockRouterEvents.on).toHaveBeenCalledWith('routeChangeStart', expect.any(Function));
            expect(mockRouterEvents.on).toHaveBeenCalledWith('routeChangeComplete', expect.any(Function));
            expect(mockRouterEvents.on).toHaveBeenCalledWith('routeChangeError', expect.any(Function));
        });

        it('logs dev diagnostics when NODE_ENV is development', async () => {
            const originalEnv = process.env.NODE_ENV;
            const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

            (process.env as any).NODE_ENV = 'development';

            await act(async () => {
                render(<App {...defaultProps} />);
            });

            expect(consoleSpy).toHaveBeenCalledWith('NODE_ENV', 'development');

            (process.env as any).NODE_ENV = originalEnv;
            consoleSpy.mockRestore();
        });
    });

    describe('componentWillUnmount', () => {
        it('deregisters route change event listeners', async () => {
            let unmount: () => void;

            await act(async () => {
                const result = render(<App {...defaultProps} />);
                unmount = result.unmount;
            });

            await act(async () => {
                unmount();
            });

            expect(mockRouterEvents.off).toHaveBeenCalledWith('routeChangeStart', expect.any(Function));
            expect(mockRouterEvents.off).toHaveBeenCalledWith('routeChangeComplete', expect.any(Function));
            expect(mockRouterEvents.off).toHaveBeenCalledWith('routeChangeError', expect.any(Function));
        });
    });

    describe('handleStart', () => {
        it('shows the spinner when a route change starts', async () => {
            await act(async () => {
                render(<App {...defaultProps} />);
            });

            const routeChangeStartHandler = mockRouterEvents.on.mock.calls.find(
                (call) => call[0] === 'routeChangeStart'
            )?.[1];

            await act(async () => {
                routeChangeStartHandler();
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleDone', () => {
        it('hides the spinner when a route change completes', async () => {
            await act(async () => {
                render(<App {...defaultProps} />);
            });

            const routeChangeStartHandler = mockRouterEvents.on.mock.calls.find(
                (call) => call[0] === 'routeChangeStart'
            )?.[1];

            const routeChangeCompleteHandler = mockRouterEvents.on.mock.calls.find(
                (call) => call[0] === 'routeChangeComplete'
            )?.[1];

            await act(async () => {
                routeChangeStartHandler();
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                routeChangeCompleteHandler();
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('handleNavigate', () => {
        it('follows a link through the router instead of a full page load', async () => {
            await act(async () => {
                render(<App {...defaultProps} />);
            });

            fireEvent.click(screen.getByRole('button', { name: 'follow a link' }));

            expect(mockPush).toHaveBeenCalledWith('/ticket');
        });
    });

    describe('handleComplete', () => {
        const completeHandler = () =>
            mockRouterEvents.on.mock.calls.find((call) => call[0] === 'routeChangeComplete')?.[1];

        const addMain = () => {
            const main = document.createElement('main');

            main.id = 'main-content';
            main.tabIndex = -1;
            document.body.appendChild(main);

            return main;
        };

        afterEach(() => {
            document.getElementById('main-content')?.remove();
        });

        it('moves focus to the main content when a page has been loaded', async () => {
            const main = addMain();

            await act(async () => {
                render(<App {...defaultProps} />);
            });
            await act(async () => {
                completeHandler()('/ticket', { shallow: false });
            });

            expect(document.activeElement).toBe(main);
        });

        it('leaves focus alone when only the query changes on the same page', async () => {
            const main = addMain();

            await act(async () => {
                render(<App {...defaultProps} />);
            });
            await act(async () => {
                completeHandler()(`${window.location.pathname}?filter=open`, { shallow: false });
            });

            expect(document.activeElement).not.toBe(main);
        });

        it('leaves focus alone for a shallow change, such as switching a tab', async () => {
            const main = addMain();

            await act(async () => {
                render(<App {...defaultProps} />);
            });
            await act(async () => {
                completeHandler()('/ticket/1?tab=attachments', { shallow: true });
            });

            expect(document.activeElement).not.toBe(main);
        });
    });
});
