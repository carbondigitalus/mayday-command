// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import OnboardingStepper from '@/components/molecules/onboarding-stepper.molecule';
import { OnboardingStep } from '@/utils/onboarding/steps';

const step = (id: OnboardingStep['id'], label: string): OnboardingStep => ({
    id,
    isApplicable: () => true,
    isComplete: () => false,
    isDismissable: false,
    label
});

const steps = [step('email', 'Email'), step('veteran', 'Status'), step('organization', 'Organization')];

describe('OnboardingStepper', () => {
    it('renders a labelled, numbered entry for every step', () => {
        render(<OnboardingStepper activeStepID='email' steps={steps} />);

        expect(screen.getByLabelText('Onboarding progress')).toBeTruthy();
        expect(screen.getAllByRole('listitem')).toHaveLength(3);
        expect(screen.getByText('Email')).toBeTruthy();
        expect(screen.getByText('Status')).toBeTruthy();
        expect(screen.getByText('Organization')).toBeTruthy();
    });

    it('marks only the active step as the current one', () => {
        render(<OnboardingStepper activeStepID='veteran' steps={steps} />);

        const items = screen.getAllByRole('listitem');

        expect(items[0]).not.toHaveAttribute('aria-current');
        expect(items[1]).toHaveAttribute('aria-current', 'step');
        expect(items[2]).not.toHaveAttribute('aria-current');
    });

    it('checks off the steps before the active one and numbers the rest', () => {
        render(<OnboardingStepper activeStepID='veteran' steps={steps} />);

        expect(screen.getByText('✓')).toBeTruthy();
        expect(screen.getByText('2')).toBeTruthy();
        expect(screen.getByText('3')).toBeTruthy();
        expect(screen.queryByText('1')).toBeNull();
    });

    it('checks off nothing on the first step', () => {
        render(<OnboardingStepper activeStepID='email' steps={steps} />);

        expect(screen.queryByText('✓')).toBeNull();
        expect(screen.getByText('1')).toBeTruthy();
    });
});
