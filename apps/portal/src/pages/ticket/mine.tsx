// NPM Modules
import * as React from 'react';

// Custom Modules
import TicketList from 'components/organisms/ticket.list';
import { PortalTemplate } from 'components/templates';

/** The active tickets assigned to the signed-in staff member. */
export default class TicketMinePage extends React.Component {
    render() {
        return (
            <PortalTemplate pageTitle='My Tickets'>
                <TicketList view='mine' />
            </PortalTemplate>
        );
    }
}
