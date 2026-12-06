// NPM Modules
import { Accordion, AccordionItem, Chip, Link } from '@heroui/react';
import * as React from 'react';

// Custom Modules
import ChevronDownIcon from 'components/atoms/icons/chevron-down.atom';

export interface PortalMenuItem {
    /** Addresses under `href` that belong to another item, so this one isn't highlighted on them. */
    except?: string[];
    /** Items without an `href` render as plain labels. */
    href?: string;
    key: string;
    label: string;
}

export interface PortalMenuSection {
    /** Marks the whole section, and so every item in it, as not built yet. */
    comingSoon?: boolean;
    /** Opens in a new tab, for links that leave the portal. */
    external?: boolean;
    href?: string;
    icon: React.ReactNode;
    isVisible: boolean;
    /** A section with items renders as an expandable group. */
    items?: PortalMenuItem[];
    key: string;
    label: string;
}

export interface PortalMenuProps {
    sections: PortalMenuSection[];
}

interface PortalMenuState {
    /** Keys of the groups currently open. */
    expandedKeys: string[];
    /** The address of the page being shown, empty until the menu is mounted. */
    pathname: string;
}

/** Whether `pathname` is the page at `href` or one under it, unless it's the page at one of `except` or under one.
 * The dashboard, `/`, only matches itself. */
function isActiveLink(href: string | undefined, pathname: string, except: string[] = []): boolean {
    return (
        !!href &&
        (pathname === href || pathname.startsWith(`${href}/`)) &&
        !except.some((address) => pathname === address || pathname.startsWith(`${address}/`))
    );
}

/** Keys of the groups holding a link to `pathname`, so the group for the current page opens itself. */
export function getActiveSectionKeys(sections: PortalMenuSection[], pathname: string): string[] {
    return sections
        .filter((section) => (section.items ?? []).some((item) => isActiveLink(item.href, pathname, item.except)))
        .map((section) => section.key);
}

const rowClassName =
    'flex cursor-pointer items-center transition-shadow gap-3 rounded-lg px-3 py-2 text-lg font-semibold hover:opacity-80 hover:shadow-lg hover:shadow-greenDarkest/50';

const itemClassName =
    'block cursor-pointer rounded-lg transition-shadow py-1 pl-10 text-base font-semibold hover:opacity-80 hover:shadow-lg hover:shadow-greenDarkest/50';

/** A link's colors: the current page's is highlighted yellow. */
const activeClassName = 'bg-safetyYellow text-black';
const inactiveClassName = 'text-greenDarkest';

/** A sidebar drawn from `sections`, which keeps track of its own open groups. */
export default class PortalMenu extends React.Component<PortalMenuProps, PortalMenuState> {
    constructor(props: PortalMenuProps) {
        super(props);
        this.state = { expandedKeys: [], pathname: '' };
    }

    componentDidMount(): void {
        /** Read after mount, not in render, so the server and first client render agree. */
        const { pathname } = window.location;

        this.setState({ expandedKeys: getActiveSectionKeys(this.props.sections, pathname), pathname });
    }

    /** Opens or closes one group. */
    private handleToggle(key: string, isOpen: boolean) {
        this.setState((state) => ({
            expandedKeys: isOpen
                ? [...state.expandedKeys.filter((expandedKey) => expandedKey !== key), key]
                : state.expandedKeys.filter((expandedKey) => expandedKey !== key)
        }));
    }

    render() {
        return (
            <nav aria-label='Portal menu' className='[&_svg]:h-5 [&_svg]:w-5'>
                {this.props.sections
                    .filter((section) => section.isVisible)
                    .map((section) =>
                        section.items ? (
                            <Accordion
                                className='px-0'
                                isCompact
                                key={section.key}
                                onSelectionChange={(keys) =>
                                    this.handleToggle(
                                        section.key,
                                        keys === 'all' || (keys as Set<React.Key>).has(section.key)
                                    )
                                }
                                selectedKeys={this.state.expandedKeys.includes(section.key) ? [section.key] : []}
                                selectionMode='multiple'
                                variant='light'
                            >
                                <AccordionItem
                                    aria-label={section.label}
                                    classNames={{
                                        content: 'pb-1',
                                        indicator:
                                            'rotate-0 data-[open=true]:rotate-180 [&_svg]:h-4! [&_svg]:w-4! [&_svg]:fill-greenDarkest',
                                        trigger:
                                            'cursor-pointer rounded-lg px-3 py-2 transition-shadow hover:opacity-80 hover:shadow-lg hover:shadow-greenDarkest/50 data-[hover=true]:bg-transparent'
                                    }}
                                    indicator={<ChevronDownIcon />}
                                    key={section.key}
                                    startContent={section.icon}
                                    title={
                                        <span className='flex items-center gap-2 text-lg font-semibold text-greenDarkest'>
                                            {section.label}
                                            {section.comingSoon && (
                                                <Chip
                                                    color='danger'
                                                    size='sm'
                                                    variant='solid'
                                                    className='bg-greenDarkest'
                                                >
                                                    Coming Soon
                                                </Chip>
                                            )}
                                        </span>
                                    }
                                >
                                    <ul>
                                        {section.items.map((item) => (
                                            <li key={item.key}>
                                                {item.href ? (
                                                    <Link
                                                        aria-current={
                                                            isActiveLink(item.href, this.state.pathname, item.except)
                                                                ? 'page'
                                                                : undefined
                                                        }
                                                        className={`${itemClassName} ${
                                                            isActiveLink(item.href, this.state.pathname, item.except)
                                                                ? activeClassName
                                                                : inactiveClassName
                                                        }`}
                                                        href={item.href}
                                                    >
                                                        {item.label}
                                                    </Link>
                                                ) : (
                                                    <span className='block py-1 pl-10 text-base font-semibold text-greenDarkest'>
                                                        {item.label}
                                                    </span>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </AccordionItem>
                            </Accordion>
                        ) : (
                            <Link
                                aria-current={isActiveLink(section.href, this.state.pathname) ? 'page' : undefined}
                                className={`${rowClassName} ${
                                    isActiveLink(section.href, this.state.pathname)
                                        ? activeClassName
                                        : inactiveClassName
                                }`}
                                href={section.href}
                                key={section.key}
                                {...(section.external ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                            >
                                {section.icon}
                                {section.label}
                            </Link>
                        )
                    )}
            </nav>
        );
    }
}
