// NPM Modules
import * as React from 'react';

// Custom Modules
import TicketTagCreateForm from 'components/molecules/forms/ticket-tag/create.molecule';
import { AdminTemplate } from 'components/templates';

/** Platform admins' page for adding a ticket tag. */
export default class AdminTicketTagCreatePage extends React.Component {
    render() {
        return (
            <AdminTemplate documentTitle='Create Ticket Tag | Admin' pageTitle='Ticket Tag Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Create Ticket Tag
                    </h1>
                    <div className='max-w-2xl w-full'>
                        <TicketTagCreateForm />
                    </div>
                </div>
            </AdminTemplate>
        );
    }
}
