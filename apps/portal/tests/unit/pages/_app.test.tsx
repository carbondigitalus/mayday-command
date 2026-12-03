// NPM Modules
import { act, render, screen } from '@testing-library/react';
import React from 'react';

// Custom Modules
import App from '@/pages/_app';

const mockRouterEvents = {
    on: jest.fn(),
    off: jest.fn()
};

jest.mock('next/router', () => ({
    events: {
        on: (...args: any[]) => mockRouterEvents.on(...args),
        off: (...args: any[]) => mockRouterEvents.off(...args)
    }
}));

jest.mock('@heroui/react', () => ({
    HeroUIProvider: ({ children }: any) => <div data-testid='heroui-provider'>{children}</div>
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
});
