// NPM Modules
import * as React from 'react';

// Custom Modules
import Spinner from 'components/atoms/Spinner';
import { BusinessCreateForm } from 'components/molecules/forms';
import { PortalTemplate } from 'components/templates';
import OrganizationContext from 'utils/context/organization.context';

interface PageProps {
    any?: any;
}

interface PageState {
    showSpinner: boolean;
}

export default class BusinessCreatePage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            showSpinner: false
        };

        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
    }

    handleFormSubmit() {
        this.setState({ showSpinner: true });
    }

    handleFormResponseReceived() {
        this.setState({ showSpinner: false });
    }

    render() {
        return (
            <PortalTemplate pageTitle='Business'>
                <Spinner showSpinner={this.state.showSpinner} />
                <div className='flex flex-col mx-20 my-10 w-1/2'>
                    <h1 className='font-bold mb-6 text-3xl text-greenDarkest'>Create Business</h1>
                    <p className='mb-6'>
                        Do not use symbols or punctuation here. You can update it afterwards if need be. Using symbols
                        or punctuation here here will create a broken link to your listing. Which will require our
                        Support Team to fix.
                    </p>
                    <OrganizationContext.Consumer>
                        {(context) => (
                            <BusinessCreateForm
                                organization={context.organization}
                                onFormResponseReceived={this.handleFormResponseReceived}
                                onFormSubmit={this.handleFormSubmit}
                            />
                        )}
                    </OrganizationContext.Consumer>
                </div>
            </PortalTemplate>
        );
    }
}
