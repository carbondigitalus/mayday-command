// NPM Modules
import * as React from 'react';

// Custom Modules
import TicketList from 'components/organisms/ticket.list';
import { PortalTemplate } from 'components/templates';

/** The active tickets of the teams the signed-in staff member belongs to. */
export default class TicketTeamPage extends React.Component {
    render() {
        return (
            <PortalTemplate pageTitle='Team Tickets'>
                <TicketList view='team' />
            </PortalTemplate>
        );
    }
}
