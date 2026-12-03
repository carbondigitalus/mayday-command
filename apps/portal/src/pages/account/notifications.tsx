// NPM Modules
import * as React from 'react';

// Custom Modules
import { AccountTemplate } from 'components/templates';

/** The account notifications page (`/account/notifications`). A placeholder until the settings exist. */
export default class AccountNotificationsPage extends React.Component {
    render() {
        return (
            <AccountTemplate activeTab='notifications' heading='Notifications: Coming Soon'>
                <p>
                    This section will be used for the config of your email and phone notifications. Any mobile app
                    notification settings will be managed in the app itself.
                </p>
            </AccountTemplate>
        );
    }
}
