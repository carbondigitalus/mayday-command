// NPM Modules
import * as React from 'react';

// Custom Modules
import TicketList from 'components/organisms/ticket.list';
import { PortalTemplate } from 'components/templates';

/** The tickets the signed-in account may see. */
export default class TicketArchivePage extends React.Component {
    render() {
        return (
            <PortalTemplate pageTitle='Tickets'>
                <TicketList />
            </PortalTemplate>
        );
    }
}
