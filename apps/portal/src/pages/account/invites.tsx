// NPM Modules
import * as React from 'react';

// Custom Modules
import { AccountInvitesForm } from 'components/molecules/forms';
import { AccountTemplate } from 'components/templates';

/** The account invites page (`/account/invites`). */
export default class AccountInvitesPage extends React.Component {
    render() {
        return (
            <AccountTemplate activeTab='invites' heading='Invites'>
                <AccountInvitesForm />
            </AccountTemplate>
        );
    }
}
