// NPM Modules
import * as React from 'react';

// Custom Modules
import Spinner from 'components/atoms/spinner.atom';
import { AccountDetailsForm } from 'components/molecules/forms';
import { AccountTemplate } from 'components/templates';

interface PageState {
    showSpinner: boolean;
}

/** The My Account page (`/account`): the account's name and email. */
export default class AccountPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            showSpinner: false
        };

        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
    }

    /** Hides the spinner when the API answers. */
    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    /** Shows the spinner when the form is submitted. */
    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    render() {
        return (
            <AccountTemplate activeTab='account' heading='Account Details'>
                <Spinner showSpinner={this.state.showSpinner} />
                <AccountDetailsForm
                    onFormResponseReceived={this.handleFormResponseReceived}
                    onFormSubmit={this.handleFormSubmit}
                />
            </AccountTemplate>
        );
    }
}
