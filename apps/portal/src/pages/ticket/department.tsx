// NPM Modules
import * as React from 'react';

// Custom Modules
import TicketList from 'components/organisms/ticket.list';
import { PortalTemplate } from 'components/templates';

/** The active tickets of the departments the signed-in staff member belongs to. */
export default class TicketDepartmentPage extends React.Component {
    render() {
        return (
            <PortalTemplate pageTitle='Department Tickets'>
                <TicketList view='department' />
            </PortalTemplate>
        );
    }
}
