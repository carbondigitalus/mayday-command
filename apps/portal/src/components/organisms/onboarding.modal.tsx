// NPM Modules
import { Modal, ModalContent } from '@heroui/react';
import * as React from 'react';

// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';

// Custom Modules
import Spinner from 'components/atoms/Spinner';
import OnboardingStepper from 'components/molecules/onboarding-stepper.molecule';
import EmailStep from './onboarding/email.step';
import OrganizationStep from './onboarding/organization.step';
import VeteranStep from './onboarding/veteran.step';
import OnboardingStepProps from 'utils/interfaces/onboarding-step-props.interface';
import { OnboardingStep, OnboardingStepID } from 'utils/onboarding/steps';

/** The component that renders each step. A `Record` over the step IDs, so
 * adding an ID to `OnboardingStepID` fails to compile until it has one. */
const stepComponents: Record<OnboardingStepID, React.ComponentType<OnboardingStepProps>> = {
    email: EmailStep,
    organization: OrganizationStep,
    veteran: VeteranStep
};

interface PageProps {
    account: AccountDTO;
    /** The step to show, or `null` when onboarding is complete. */
    activeStep: OnboardingStep | null;
    /** Every step this account has to go through, for the progress indicator. */
    applicableSteps: OnboardingStep[];
    isOpen: boolean;
    /** Which view the organization step opens on. */
    organizationInitialView: 'choice' | 'create';
    onClose: () => void;
    onLogout: () => void;
    onStepComplete: () => Promise<void> | void;
}

interface PageState {
    isBusy: boolean;
}

/** Onboarding for an account that isn't ready to use VeteranDB yet: one
 * modal whose "pages" are the steps in `onboardingSteps` — verify email,
 * verify Veteran status, then create or join an Organization. Steps that
 * gate the session can't be dismissed (no close button, no Escape, no
 * click-away); only the organization step can. Which step shows is decided
 * by the registry, not here, so this component never changes when a step is
 * added. */
export default class OnboardingModal extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = { isBusy: false };

        this.handleBusyChange = this.handleBusyChange.bind(this);
    }

    private handleBusyChange(isBusy: boolean) {
        this.setState({ isBusy });
    }

    render() {
        const { activeStep } = this.props;
        const isDismissable = activeStep?.isDismissable ?? false;
        const StepComponent = activeStep ? stepComponents[activeStep.id] : null;

        return (
            <>
                {/* Rendered outside <Modal> — HeroUI animates the modal's
                 * children with a framer-motion transform, which would
                 * scope this `fixed` overlay to the modal instead of the
                 * full viewport if nested inside it. */}
                <Spinner showSpinner={this.state.isBusy} />
                <Modal
                    hideCloseButton={!isDismissable}
                    isDismissable={isDismissable}
                    isKeyboardDismissDisabled={!isDismissable}
                    isOpen={this.props.isOpen}
                    onClose={this.props.onClose}
                >
                    <ModalContent>
                        {activeStep && StepComponent && (
                            <>
                                {this.props.applicableSteps.length > 1 && (
                                    <OnboardingStepper
                                        activeStepID={activeStep.id}
                                        steps={this.props.applicableSteps}
                                    />
                                )}
                                <StepComponent
                                    account={this.props.account}
                                    initialView={this.props.organizationInitialView}
                                    onBusyChange={this.handleBusyChange}
                                    onClose={this.props.onClose}
                                    onLogout={this.props.onLogout}
                                    onStepComplete={this.props.onStepComplete}
                                />
                            </>
                        )}
                    </ModalContent>
                </Modal>
            </>
        );
    }
}
