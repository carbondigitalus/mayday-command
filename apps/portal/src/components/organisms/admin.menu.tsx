// NPM Modules
import { Link } from '@heroui/react';
import * as React from 'react';

// Custom Modules
import TagIcon from 'components/atoms/icons/tag.atom';
import UserIcon from 'components/atoms/icons/user.atom';
import PortalMenu, { PortalMenuSection } from 'components/organisms/portal.menu';

/** The admin area's sections. A section is added once it works. */
const sections: PortalMenuSection[] = [
    {
        icon: <UserIcon />,
        isVisible: true,
        items: [
            { href: '/admin/accounts', key: 'accounts', label: 'Accounts' },
            { href: '/admin/teams', key: 'teams', label: 'Teams' }
        ],
        key: 'people',
        label: 'People'
    },
    {
        icon: <TagIcon />,
        isVisible: true,
        items: [{ href: '/admin/ticket-tags', key: 'ticket-tags', label: 'Ticket Tags' }],
        key: 'tickets',
        label: 'Tickets'
    }
];

/** The sidebar of the admin area: the way back to the main portal, then the admin sections. */
export default class AdminMenu extends React.Component {
    render() {
        return (
            <>
                <Link
                    className='bg-black block font-semibold mb-4 mx-2 px-3 py-2 rounded-lg text-center text-safetyYellow'
                    href='/'
                >
                    Back to App
                </Link>
                <PortalMenu sections={sections} />
            </>
        );
    }
}
