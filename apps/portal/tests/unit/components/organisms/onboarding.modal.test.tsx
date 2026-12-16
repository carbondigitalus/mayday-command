// NPM Modules
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import OnboardingModal from '@/components/organisms/onboarding.modal';
import { OnboardingStep, onboardingSteps } from '@/utils/onboarding/steps';

jest.mock('@heroui/react', () => ({
    Modal: ({ children, hideCloseButton, isDismissable, isKeyboardDismissDisabled, isOpen, onClose }: any) =>
        isOpen ? (
            <div
                data-testid='modal'
                data-hide-close={String(!!hideCloseButton)}
                data-is-dismissable={String(!!isDismissable)}
                data-keyboard-dismiss-disabled={String(!!isKeyboardDismissDisabled)}
            >
                <button onClick={onClose}>Modal Close</button>
                {children}
            </div>
        ) : null,
    ModalContent: ({ children }: any) => <div>{children}</div>
}));

jest.mock('components/atoms/spinner.atom', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('components/molecules/onboarding-stepper.molecule', () => {
    return function MockStepper(props: { activeStepID: string; steps: Array<{ id: string }> }) {
        return (
            <div data-testid='stepper' data-active={props.activeStepID}>
                {props.steps.map((step) => step.id).join(',')}
            </div>
        );
    };
});

const mockStepProps = jest.fn();
const mockStep = (testID: string) => {
    return function MockStep(props: any) {
        mockStepProps(props);
        return (
            <div data-testid={testID}>
                <button onClick={() => props.onBusyChange(true)}>Busy</button>
                <button onClick={() => props.onBusyChange(false)}>Idle</button>
            </div>
        );
    };
};

jest.mock('components/organisms/onboarding/email.step', () => ({
    __esModule: true,
    default: (props: any) => mockStep('email-step')(props)
}));
jest.mock('components/organisms/onboarding/organization.step', () => ({
    __esModule: true,
    default: (props: any) => mockStep('organization-step')(props)
}));

const account: any = { id: '1', email: 'a@b.com' };

const stepByID = (id: OnboardingStep['id']) => onboardingSteps.find((step) => step.id === id) as OnboardingStep;

const defaultProps = {
    account,
    activeStep: stepByID('email'),
    applicableSteps: onboardingSteps,
    isOpen: true,
    onClose: jest.fn(),
    onLogout: jest.fn(),
    onStepComplete: jest.fn(),
    organizationInitialView: 'choice' as const
};

describe('OnboardingModal', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('focus', () => {
        afterEach(() => {
            document.body.innerHTML = '';
        });

        it('moves focus to the main content when the modal closes', async () => {
            const main = document.createElement('main');

            main.id = 'main-content';
            main.tabIndex = -1;
            document.body.appendChild(main);

            const { rerender } = render(<OnboardingModal {...defaultProps} />);

            rerender(<OnboardingModal {...defaultProps} isOpen={false} />);

            await waitFor(() => expect(document.activeElement).toBe(main));
        });

        it('leaves focus on the button the modal gave it back to', async () => {
            const main = document.createElement('main');
            const trigger = document.createElement('button');
            const dialog = document.createElement('div');

            main.id = 'main-content';
            main.tabIndex = -1;
            dialog.setAttribute('role', 'dialog');
            document.body.append(main, trigger, dialog);

            const { rerender } = render(<OnboardingModal {...defaultProps} />);

            rerender(<OnboardingModal {...defaultProps} isOpen={false} />);
            trigger.focus();
            dialog.remove();

            await new Promise((resolve) => setTimeout(resolve, 100));

            expect(document.activeElement).toBe(trigger);
        });

        it('leaves focus alone while the modal stays open', () => {
            const main = document.createElement('main');

            main.id = 'main-content';
            main.tabIndex = -1;
            document.body.appendChild(main);

            const { rerender } = render(<OnboardingModal {...defaultProps} />);

            rerender(<OnboardingModal {...defaultProps} activeStep={stepByID('organization')} />);

            expect(document.activeElement).not.toBe(main);
        });
    });

    describe('app root', () => {
        const isInert = () => document.getElementById('__next')?.hasAttribute('inert');

        beforeEach(() => {
            document.body.innerHTML = '<div id="__next"></div>';
        });

        afterEach(() => {
            document.body.innerHTML = '';
        });

        it('is inert while the modal is open', () => {
            render(<OnboardingModal {...defaultProps} />, {
                container: document.body.appendChild(document.createElement('div'))
            });

            expect(isInert()).toBe(true);
        });

        it('is not inert when the modal starts closed', () => {
            render(<OnboardingModal {...defaultProps} isOpen={false} />);

            expect(isInert()).toBe(false);
        });

        it('becomes inert when the modal opens and is cleared when it closes', () => {
            const { rerender } = render(<OnboardingModal {...defaultProps} isOpen={false} />);

            rerender(<OnboardingModal {...defaultProps} />);
            expect(isInert()).toBe(true);

            rerender(<OnboardingModal {...defaultProps} isOpen={false} />);
            expect(isInert()).toBe(false);
        });

        it('is cleared when the modal unmounts while open', () => {
            const { unmount } = render(<OnboardingModal {...defaultProps} />);

            unmount();

            expect(isInert()).toBe(false);
        });
    });

    describe('render', () => {
        it('renders nothing when closed', () => {
            render(<OnboardingModal {...defaultProps} isOpen={false} />);

            expect(screen.queryByTestId('modal')).toBeNull();
        });

        it('renders the component for the active step', () => {
            const { rerender } = render(<OnboardingModal {...defaultProps} />);
            expect(screen.getByTestId('email-step')).toBeTruthy();

            rerender(<OnboardingModal {...defaultProps} activeStep={stepByID('organization')} />);
            expect(screen.getByTestId('organization-step')).toBeTruthy();
            expect(screen.queryByTestId('email-step')).toBeNull();
        });

        it('renders no step when onboarding is complete', () => {
            render(<OnboardingModal {...defaultProps} activeStep={null} isOpen={false} />);

            expect(screen.queryByTestId('email-step')).toBeNull();
            expect(screen.queryByTestId('organization-step')).toBeNull();
        });

        it('passes the step everything it needs', () => {
            render(<OnboardingModal {...defaultProps} organizationInitialView='create' />);

            expect(mockStepProps).toHaveBeenCalledWith(
                expect.objectContaining({
                    account,
                    initialView: 'create',
                    onClose: defaultProps.onClose,
                    onLogout: defaultProps.onLogout,
                    onStepComplete: defaultProps.onStepComplete
                })
            );
        });
    });

    describe('dismissal', () => {
        it('locks the modal on the email step', () => {
            render(<OnboardingModal {...defaultProps} activeStep={stepByID('email')} />);

            const modal = screen.getByTestId('modal');
            expect(modal).toHaveAttribute('data-hide-close', 'true');
            expect(modal).toHaveAttribute('data-is-dismissable', 'false');
            expect(modal).toHaveAttribute('data-keyboard-dismiss-disabled', 'true');
        });

        it('lets the organization step be closed', () => {
            render(<OnboardingModal {...defaultProps} activeStep={stepByID('organization')} />);

            const modal = screen.getByTestId('modal');
            expect(modal).toHaveAttribute('data-hide-close', 'false');
            expect(modal).toHaveAttribute('data-is-dismissable', 'true');
            expect(modal).toHaveAttribute('data-keyboard-dismiss-disabled', 'false');
        });

        it('calls onClose when the modal asks to close', () => {
            render(<OnboardingModal {...defaultProps} activeStep={stepByID('organization')} />);

            fireEvent.click(screen.getByText('Modal Close'));

            expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
        });
    });

    describe('stepper', () => {
        it('shows the progress indicator with the applicable steps', () => {
            render(<OnboardingModal {...defaultProps} />);

            expect(screen.getByTestId('stepper')).toHaveTextContent('email,organization');
            expect(screen.getByTestId('stepper')).toHaveAttribute('data-active', 'email');
        });

        it('hides the progress indicator when there is only one step', () => {
            render(<OnboardingModal {...defaultProps} applicableSteps={[stepByID('email')]} />);

            expect(screen.queryByTestId('stepper')).toBeNull();
        });
    });

    describe('spinner', () => {
        it('is hidden by default', () => {
            render(<OnboardingModal {...defaultProps} />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });

        it('follows the busy state a step reports', () => {
            render(<OnboardingModal {...defaultProps} />);

            fireEvent.click(screen.getByText('Busy'));
            expect(screen.getByTestId('spinner')).toBeTruthy();

            fireEvent.click(screen.getByText('Idle'));
            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
