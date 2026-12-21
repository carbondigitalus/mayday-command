// NPM Modules
import { HeroUIProvider, Tabs } from '@heroui/react';
import type { TabsProps } from '@heroui/react';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

/** HeroUI's `Tabs` props, less the ones this component sets itself. `key` is left out too: React never passes it to a
 * component, so forwarding it would only clash with React's own `key` type. */
interface ComponentProps extends Omit<TabsProps, 'children' | 'key' | 'onSelectionChange' | 'selectedKey'> {
    /** The `Tab` elements, each with a `key`. Only static children are supported, not HeroUI's render-function form. */
    children: React.ReactNode;
    /** Name of the URL query parameter that holds the selected tab. */
    paramName?: string;
    router: NextRouter;
}

/** HeroUI `Tabs` whose selected tab lives in the URL (`?tab=contact`), so reloading, sharing the link, or using the
 * browser's back and forward buttons all land on the same tab. Each tab is a real link, so hovering shows where it
 * goes and it can be opened in a new tab. The first `Tab` is selected when the URL names no tab, or one that doesn't
 * exist. */
class URLTabs extends React.Component<ComponentProps> {
    static defaultProps = {
        paramName: 'tab'
    };

    constructor(props: ComponentProps) {
        super(props);

        this.handleNavigate = this.handleNavigate.bind(this);
    }

    private get tabKeys(): string[] {
        const keys: string[] = [];

        React.Children.forEach(this.props.children, (child) => {
            if (React.isValidElement(child) && child.key !== null) {
                keys.push(String(child.key));
            }
        });

        return keys;
    }

    private get selectedKey(): string {
        const requested = this.props.router.query[this.props.paramName];

        return typeof requested === 'string' && this.tabKeys.includes(requested) ? requested : this.tabKeys[0];
    }

    /** The current address with this tab named. Other query parameters and the page itself are left as they are. */
    private getTabHref(key: string): string {
        const [path, search = ''] = this.props.router.asPath.split('#')[0].split('?');
        const params = new URLSearchParams(search);

        params.set(this.props.paramName, key);

        return `${path}?${params.toString()}`;
    }

    /** The `Tab` elements, each given its own link. */
    private get tabs(): React.ReactNode[] {
        const tabs: React.ReactNode[] = [];

        React.Children.forEach(this.props.children, (child) => {
            if (React.isValidElement<{ href?: string }>(child) && child.key !== null) {
                tabs.push(React.cloneElement(child, { href: this.getTabHref(String(child.key)) }));
            } else {
                tabs.push(child);
            }
        });

        return tabs;
    }

    /** Called by HeroUI when a tab link is clicked, in place of the browser following the link with a full page load.
     * Ctrl/Cmd/Shift/Alt and middle clicks aren't routed here, so "open in a new tab" still works. */
    private handleNavigate(href: string) {
        void this.props.router.push(href, undefined, { scroll: false, shallow: true });
    }

    render() {
        // A statically generated page is rendered first with an empty `router.query`, and only knows the tab after
        // hydration. Hiding the tabs until then avoids a flash of the first tab on a reload.
        const tabsProps: Partial<ComponentProps> = { ...this.props };
        delete tabsProps.paramName;
        delete tabsProps.router;

        return (
            <div className={this.props.router.isReady ? 'contents' : 'invisible'}>
                <HeroUIProvider navigate={this.handleNavigate} validationBehavior='aria'>
                    <Tabs {...tabsProps} selectedKey={this.selectedKey}>
                        {this.tabs}
                    </Tabs>
                </HeroUIProvider>
            </div>
        );
    }
}

export default withRouter(URLTabs);
