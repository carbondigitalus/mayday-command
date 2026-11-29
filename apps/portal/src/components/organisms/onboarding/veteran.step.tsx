// NPM Modules
import { Button, ModalBody, ModalHeader } from '@heroui/react';
import * as React from 'react';

// Custom Modules
import OnboardingStepProps from 'utils/interfaces/onboarding-step-props.interface';

interface PageState {
    hasChecked: boolean;
}

/** Step 2: the "you must verify before doing anything" notice for
 * Veteran/Dependent accounts. Deliberately not dismissible: there's no
 * client-side way to satisfy it (verification is staff-granted), so closing
 * it would just let the account forget it's blocked. "Check Status" re-reads
 * the account so the modal moves on as soon as staff approve it. */
export default class VeteranStep extends React.Component<OnboardingStepProps, PageState> {
    constructor(props: OnboardingStepProps) {
        super(props);

        this.state = { hasChecked: false };

        this.handleCheckStatus = this.handleCheckStatus.bind(this);
    }

    private async handleCheckStatus() {
        this.props.onBusyChange(true);
        await this.props.onStepComplete();
        this.props.onBusyChange(false);
        this.setState({ hasChecked: true });
    }

    render() {
        return (
            <>
                <ModalHeader>
                    <h3 className='font-bold text-2xl text-greenDarkest'>Verification Required</h3>
                </ModalHeader>
                <ModalBody className='pb-8'>
                    <p className='mb-6'>
                        Until your account is verified, all of your content will be flagged as &quot;unverified&quot;
                        and creating an Organization is blocked. You can start verification at the link below.
                        <br />
                        <br />
                        Note: This is not yet automated. Until then, staff will manually review your submission and
                        update your account.
                    </p>
                    {this.state.hasChecked && (
                        <p className='mb-4 text-danger'>Your verification has not been completed yet.</p>
                    )}
                    <div className='flex flex-col gap-4'>
                        <Button
                            as='a'
                            className='bg-greenDarkest font-bold p-6 text-lg text-sandLight uppercase'
                            href='https://veterandb.com/verify'
                            target='_blank'
                            rel='noreferrer'
                        >
                            Verify Now
                        </Button>
                        <Button
                            className='font-bold p-6 text-lg uppercase'
                            variant='bordered'
                            onPress={this.handleCheckStatus}
                        >
                            Check Status
                        </Button>
                    </div>
                </ModalBody>
            </>
        );
    }
}
