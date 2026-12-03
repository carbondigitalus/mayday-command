// NPM Modules
import * as React from 'react';

// Custom Modules
import { AccountSettingsForm } from 'components/molecules/forms';
import { AccountTemplate } from 'components/templates';

/** The account settings page (`/account/settings`). */
export default class AccountSettingsPage extends React.Component {
    render() {
        return (
            <AccountTemplate activeTab='settings' heading='Settings'>
                <AccountSettingsForm />
            </AccountTemplate>
        );
    }
}
