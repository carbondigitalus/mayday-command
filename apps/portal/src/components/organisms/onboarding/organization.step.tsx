// NPM Modules
import { Button, ModalBody, ModalHeader } from '@heroui/react';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import { brand } from '@mayday-command/branding-config';

// Custom Modules
import { OrganizationCreateForm } from 'components/molecules/forms';
import OnboardingStepProps from 'utils/interfaces/onboarding-step-props.interface';

interface PageState {
    view: 'choice' | 'create';
}

/** Step 2: "Organizations are required to do anything within Mayday Command"
 * prompt, shown to accounts with none. Offers the two real ways to get one:
 * create an organization (inline form, right here), or check pending
 * invites (redirects to the Invites tab on the account page — see
 * `pages/account/invites.tsx`). Also what the "Add Organization" button on
 * `/organization` opens, via `OrganizationContext.openCreateOrganizationModal`,
 * straight to the create view. The only step the user can close. */
export default class OrganizationStep extends React.Component<OnboardingStepProps, PageState> {
    constructor(props: OnboardingStepProps) {
        super(props);

        this.state = { view: props.initialView ?? 'choice' };

        this.handleCreateClick = this.handleCreateClick.bind(this);
        this.handleCreated = this.handleCreated.bind(this);
        this.handleFormResponseReceived = this.handleFormResponseReceived.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleJoinClick = this.handleJoinClick.bind(this);
    }

    private handleCreateClick() {
        this.setState({ view: 'create' });
    }

    /** Reload so the Portal picks up the new org and every dependent bit of
     * state (sidebar, selector, dashboard) reflects it. */
    private handleCreated() {
        window.location.reload();
    }

    private handleFormResponseReceived() {
        this.props.onBusyChange(false);
    }

    private handleFormSubmit() {
        this.props.onBusyChange(true);
    }

    private handleJoinClick() {
        this.props.onClose();
        Router.push('/account/invites');
    }

    render() {
        if (this.state.view === 'create') {
            return (
                <>
                    <ModalHeader>
                        <h3 className='font-bold text-2xl text-greenDarkest'>Create Organization</h3>
                    </ModalHeader>
                    <ModalBody className='pb-8'>
                        <OrganizationCreateForm
                            onFormResponseReceived={this.handleFormResponseReceived}
                            onFormSubmit={this.handleFormSubmit}
                            onSuccess={this.handleCreated}
                        />
                    </ModalBody>
                </>
            );
        }

        return (
            <>
                <ModalHeader>
                    <h3 className='font-bold text-2xl text-greenDarkest'>Organizations Required</h3>
                </ModalHeader>
                <ModalBody className='pb-8'>
                    <p className='mb-6'>
                        Organizations are required to do anything within {brand.name}. Create your own, or if someone
                        has already invited you to theirs, check your pending invites.
                    </p>
                    <div className='flex flex-col gap-4'>
                        <Button
                            className='bg-greenDarkest font-bold p-6 text-lg text-sandLight uppercase'
                            onPress={this.handleCreateClick}
                        >
                            Create an Organization
                        </Button>
                        <Button
                            className='font-bold p-6 text-lg uppercase'
                            variant='bordered'
                            onPress={this.handleJoinClick}
                        >
                            I&apos;m Joining an Organization
                        </Button>
                    </div>
                </ModalBody>
            </>
        );
    }
}
