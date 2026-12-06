// NPM Modules
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Custom Modules
import TicketView from 'components/organisms/ticket.view';
import { PortalTemplate } from 'components/templates';

/** The router, for the ticket ID in the URL. */
interface PageProps {
    router: NextRouter;
}

/** The page for reading and replying to one ticket. */
class TicketPage extends React.Component<PageProps> {
    render() {
        return (
            <PortalTemplate pageTitle='Ticket'>
                <TicketView
                    tab={String(this.props.router.query.tab ?? '')}
                    ticketID={String(this.props.router.query.id ?? '')}
                />
            </PortalTemplate>
        );
    }
}

export default withRouter(TicketPage);
