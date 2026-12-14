// NPM Modules
import * as React from 'react';

// Custom Modules
import TicketCreateForm from 'components/molecules/forms/ticket/create.molecule';
import { PortalTemplate } from 'components/templates';

/** The page for opening a new ticket. */
export default class TicketCreatePage extends React.Component {
    render() {
        return (
            <PortalTemplate pageTitle='Create Ticket'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Create Ticket
                    </h1>
                    <div className='max-w-2xl w-full'>
                        <TicketCreateForm />
                    </div>
                </div>
            </PortalTemplate>
        );
    }
}
