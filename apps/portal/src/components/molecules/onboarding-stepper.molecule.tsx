// NPM Modules
import * as React from 'react';

// Custom Modules
import { OnboardingStep, OnboardingStepID } from 'utils/onboarding/steps';

interface PageProps {
    activeStepID: OnboardingStepID;
    /** Only the steps this account has to complete — a Civilian never sees "Status". */
    steps: OnboardingStep[];
}

/** Numbered progress indicator for `OnboardingModal`. HeroUI has no
 * stepper, so this is a plain ordered list: finished steps are filled in,
 * the current one is outlined, and the rest are muted. */
export default class OnboardingStepper extends React.Component<PageProps> {
    render() {
        const activeIndex = this.props.steps.findIndex((step) => step.id === this.props.activeStepID);

        return (
            <ol aria-label='Onboarding progress' className='flex items-center justify-center gap-3 px-6 pt-6'>
                {this.props.steps.map((step, index) => {
                    const isActive = index === activeIndex;
                    const isDone = index < activeIndex;

                    return (
                        <li
                            key={step.id}
                            aria-current={isActive ? 'step' : undefined}
                            className='flex flex-col gap-1 items-center'
                        >
                            <span
                                className={`flex font-bold h-8 items-center justify-center rounded-full w-8 ${
                                    isDone
                                        ? 'bg-greenDarkest text-sandLight'
                                        : isActive
                                          ? 'border-2 border-greenDarkest text-greenDarkest'
                                          : 'border-2 border-default-300 text-default-700'
                                }`}
                            >
                                {isDone ? '✓' : index + 1}
                            </span>
                            <span
                                className={`text-xs uppercase ${
                                    isActive ? 'font-bold text-greenDarkest' : 'text-default-700'
                                }`}
                            >
                                {step.label}
                            </span>
                        </li>
                    );
                })}
            </ol>
        );
    }
}
