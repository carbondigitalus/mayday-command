// NPM Modules
import * as React from 'react';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';

// Custom Modules
import BuildingIcon from 'components/atoms/icons/building.atom';
import HouseIcon from 'components/atoms/icons/house.atom';
import TicketIcon from 'components/atoms/icons/ticket.atom';
import PortalMenu, { PortalMenuSection } from 'components/organisms/portal.menu';
import { hasAnyRole } from 'utils/access/hasRole';
import AccountContext from 'utils/context/account.context';

/** The Tickets entry for people who aren't staff: one link to their tickets. */
const customerTicketSection: PortalMenuSection = {
    href: '/ticket',
    icon: <TicketIcon />,
    isVisible: true,
    key: 'ticket',
    label: 'Tickets'
};

/** The Tickets entry for platform staff: a group with every ticket, the tickets of their departments and the
 * tickets assigned to them. */
const staffTicketSection: PortalMenuSection = {
    icon: <TicketIcon />,
    isVisible: true,
    items: [
        { except: ['/ticket/department', '/ticket/mine'], href: '/ticket', key: 'all', label: 'All Tickets' },
        { href: '/ticket/department', key: 'department', label: 'Department Tickets' },
        { href: '/ticket/mine', key: 'mine', label: 'My Tickets' }
    ],
    key: 'ticket',
    label: 'Tickets'
};

/** The sidebar of the main portal. Must render inside the portal template, which provides the account. */
export default class MainMenu extends React.Component {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    render() {
        const sections: PortalMenuSection[] = [
            { href: '/', icon: <HouseIcon />, isVisible: true, key: 'dashboard', label: 'Dashboard' },
            {
                href: '/organization',
                icon: <BuildingIcon />,
                isVisible: true,
                key: 'organization',
                label: 'Organizations'
            },
            hasAnyRole(this.context, platformRoles) ? staffTicketSection : customerTicketSection
        ];

        return <PortalMenu sections={sections} />;
    }
}
