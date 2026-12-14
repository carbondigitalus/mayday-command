// NPM Modules
import Link from 'next/link';
import * as React from 'react';

// Custom Modules
import PortalTemplate from './portal.template';

/** The My Account sections, in menu order. Each is its own page, at `href`. */
const sections = [
    { href: '/account', key: 'account', title: 'Account' },
    { href: '/account/security', key: 'security', title: 'Security' },
    { href: '/account/invites', key: 'invites', title: 'Invites' },
    { href: '/account/settings', key: 'settings', title: 'Settings' },
    { href: '/account/notifications', key: 'notifications', title: 'Notifications' }
] as const;

interface PageProps {
    /** The section of the page being shown, whose link is highlighted. */
    activeTab: (typeof sections)[number]['key'];
    children: React.ReactNode;
    /** The heading above the page's content. */
    heading: string;
}

/** The wrapper for the My Account pages: the portal frame and the section links, around the page's own content. */
export default class AccountTemplate extends React.Component<PageProps> {
    render() {
        const section = sections.find((candidate) => candidate.key === this.props.activeTab);

        return (
            <PortalTemplate documentTitle={`${section?.title} | My Account`} pageTitle='My Account'>
                <div id='account-page' className='bg-greenDarkest lg:m-20 lg:p-10 lg:w-8/12 m-4 p-4 rounded-2xl'>
                    <div className='bg-white flex flex-col lg:flex-row rounded-2xl'>
                        <nav
                            aria-label='Account sections'
                            className='flex flex-wrap gap-2 lg:flex-col lg:gap-4 lg:p-6 lg:shrink-0 lg:w-60 p-4'
                        >
                            {sections.map((section) => {
                                const isActive = section.key === this.props.activeTab;

                                return (
                                    <Link
                                        key={section.key}
                                        aria-current={isActive ? 'page' : undefined}
                                        className={`lg:px-0 px-3 py-1.5 rounded-xl text-center ${
                                            isActive
                                                ? 'bg-safetyYellow text-black'
                                                : 'bg-black hover:bg-safetyYellow hover:text-black text-white'
                                        }`}
                                        href={section.href}
                                    >
                                        {section.title}
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className='grow lg:p-10 p-4'>
                            <h2 className='font-bold mb-5 text-2xl text-greenDarkest'>{this.props.heading}</h2>
                            {this.props.children}
                        </div>
                    </div>
                </div>
            </PortalTemplate>
        );
    }
}
