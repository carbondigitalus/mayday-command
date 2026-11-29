// NPM Modules
import { Tab } from '@heroui/react';
import { fireEvent, render, screen } from '@testing-library/react';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Custom Modules
import URLTabs from '@/components/molecules/url-tabs.molecule';

// `withRouter` is mocked to an identity function, so the router is passed in as a prop instead.
jest.mock('next/router', () => ({
    withRouter: (Component: any) => Component
}));

jest.mock('@heroui/react', () => {
    const ReactLib = jest.requireActual<typeof React>('react');

    return {
        // Calls `navigate` the way HeroUI does when a tab link is clicked.
        HeroUIProvider: ({ children, navigate }: any) => (
            <div>
                <button data-testid='navigate' onClick={() => navigate('/podcast/podcast-1?tab=logo')} type='button'>
                    navigate
                </button>
                {children}
            </div>
        ),
        Tab: () => null,
        // One link per `Tab`, as HeroUI renders a `Tab` that has an `href`.
        Tabs: ({ children, selectedKey, ...props }: any) => (
            <div data-selected-key={selectedKey} data-testid='tabs' data-vertical={String(props.isVertical)}>
                {ReactLib.Children.map(children, (child: any) => (
                    <a href={child.props.href} role='tab'>
                        {child.props.title}
                    </a>
                ))}
            </div>
        )
    };
});

const URLTabsUnderTest = URLTabs as unknown as React.ComponentType<Record<string, unknown>>;

function buildRouter(overrides: Partial<NextRouter> = {}) {
    return {
        asPath: '/podcast/podcast-1',
        isReady: true,
        pathname: '/podcast/[id]',
        push: jest.fn(),
        query: { id: 'podcast-1' },
        ...overrides
    } as unknown as NextRouter;
}

function renderTabs(router: NextRouter, props: Record<string, unknown> = {}) {
    return render(
        <URLTabsUnderTest aria-label='Options' router={router} {...props}>
            <Tab key='details' title='Details' />
            <Tab key='contact' title='Contact' />
            <Tab key='logo' title='Logo' />
        </URLTabsUnderTest>
    );
}

describe('URLTabs', () => {
    describe('the selected tab', () => {
        it('is the tab named in the URL', () => {
            renderTabs(buildRouter({ query: { id: 'podcast-1', tab: 'contact' } }));

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'contact');
        });

        it('is the first tab when the URL names no tab', () => {
            renderTabs(buildRouter());

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'details');
        });

        it('is the first tab when the URL names a tab that does not exist', () => {
            renderTabs(buildRouter({ query: { id: 'podcast-1', tab: 'nope' } }));

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'details');
        });

        it('is the first tab when the tab parameter is repeated in the URL', () => {
            renderTabs(buildRouter({ query: { id: 'podcast-1', tab: ['contact', 'logo'] } }));

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'details');
        });
    });

    describe('the tab links', () => {
        it('gives every tab a link to the current page with that tab named', () => {
            renderTabs(buildRouter());

            expect(screen.getByRole('tab', { name: 'Details' })).toHaveAttribute(
                'href',
                '/podcast/podcast-1?tab=details'
            );
            expect(screen.getByRole('tab', { name: 'Contact' })).toHaveAttribute(
                'href',
                '/podcast/podcast-1?tab=contact'
            );
            expect(screen.getByRole('tab', { name: 'Logo' })).toHaveAttribute('href', '/podcast/podcast-1?tab=logo');
        });

        it('keeps the other query parameters and replaces the tab already in the URL', () => {
            renderTabs(
                buildRouter({
                    asPath: '/podcast/podcast-1?utm=x&tab=contact',
                    query: { id: 'podcast-1', tab: 'contact', utm: 'x' }
                })
            );

            expect(screen.getByRole('tab', { name: 'Logo' })).toHaveAttribute(
                'href',
                '/podcast/podcast-1?utm=x&tab=logo'
            );
        });

        it('leaves the hash out of the links', () => {
            renderTabs(buildRouter({ asPath: '/podcast/podcast-1?tab=contact#section' }));

            expect(screen.getByRole('tab', { name: 'Logo' })).toHaveAttribute('href', '/podcast/podcast-1?tab=logo');
        });

        it('uses the query parameter name it is given', () => {
            renderTabs(buildRouter({ asPath: '/podcast/podcast-1?section=contact', query: { section: 'contact' } }), {
                paramName: 'section'
            });

            expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'contact');
            expect(screen.getByRole('tab', { name: 'Logo' })).toHaveAttribute(
                'href',
                '/podcast/podcast-1?section=logo'
            );
        });
    });

    it('follows a clicked tab link with a client side navigation, not a reload or a jump to the top', () => {
        const router = buildRouter();
        renderTabs(router);

        fireEvent.click(screen.getByTestId('navigate'));

        expect(router.push).toHaveBeenCalledWith('/podcast/podcast-1?tab=logo', undefined, {
            scroll: false,
            shallow: true
        });
    });

    it('passes the other props through to the tabs', () => {
        renderTabs(buildRouter(), { isVertical: true });

        expect(screen.getByTestId('tabs')).toHaveAttribute('data-vertical', 'true');
    });

    it('is hidden until the router is ready, so a reload does not flash the first tab', () => {
        const { container, rerender } = renderTabs(buildRouter({ isReady: false, query: {} }));

        expect(container.firstChild).toHaveClass('invisible');

        rerender(
            <URLTabsUnderTest
                aria-label='Options'
                router={buildRouter({ asPath: '/podcast/podcast-1?tab=logo', query: { tab: 'logo' } })}
            >
                <Tab key='details' title='Details' />
                <Tab key='contact' title='Contact' />
                <Tab key='logo' title='Logo' />
            </URLTabsUnderTest>
        );

        expect(container.firstChild).toHaveClass('contents');
        expect(screen.getByTestId('tabs')).toHaveAttribute('data-selected-key', 'logo');
    });
});
