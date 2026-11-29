// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import { staffAccessRoles } from '@mayday-command/utils/constants/roles.constants';
import {
    universalVerificationTypes,
    verificationRequiredAccountTypes
} from '@mayday-command/utils/constants/verification.constants';
import VerificationType from '@mayday-command/utils/enums/VerificationType.enum';
import isVerified from '@mayday-command/utils/helpers/isVerified';

// Custom Modules
import { getAccessibleOrganizations } from 'utils/access/getAccessibleOrganizations';
import { hasAnyRole } from 'utils/access/hasRole';

/** Widen this union (and `onboardingSteps`, and the component map in
 * `OnboardingModal`) to add a step, e.g. `'phone'` for a 2FA number. */
export type OnboardingStepID = 'email' | 'organization' | 'veteran';

/** Everything a step needs to decide whether it applies and is satisfied. */
export interface OnboardingState {
    account: AccountDTO;
    /** True when the account holds an active role on at least one Organization. */
    hasOrganization: boolean;
    isOnDashboard: boolean;
    /** True when the user explicitly asked to add an Organization (the
     * "Add Organization" button), as opposed to being prompted for one. */
    isOrganizationRequested: boolean;
    isStaff: boolean;
}

export interface OnboardingStep {
    id: OnboardingStepID;
    /** Only the organization step can be closed — the others gate the whole
     * session, and there's nothing the user can do client-side to skip them. */
    isDismissable: boolean;
    /** Whether this account has to go through the step at all. */
    isApplicable: (state: OnboardingState) => boolean;
    /** Whether the step is already satisfied. */
    isComplete: (state: OnboardingState) => boolean;
    label: string;
}

/** Builds the state `onboardingSteps` reason over from an account and the
 * page it's loaded on. */
export function getOnboardingState(
    account: AccountDTO,
    options: { isOnDashboard: boolean; isOrganizationRequested: boolean }
): OnboardingState {
    return {
        account,
        hasOrganization: getAccessibleOrganizations(account).length > 0,
        isOnDashboard: options.isOnDashboard,
        isOrganizationRequested: options.isOrganizationRequested,
        isStaff: hasAnyRole(account, staffAccessRoles)
    };
}

/** Where an account stands in onboarding, in the order steps are shown:
 * email first (the welcome email and everything else waits on it), then
 * Veteran/Dependent verification, then an Organization. */
export const onboardingSteps: OnboardingStep[] = [
    {
        id: 'email',
        isDismissable: false,
        isApplicable: () => universalVerificationTypes.includes(VerificationType.Email),
        isComplete: ({ account }) => isVerified(account, VerificationType.Email),
        label: 'Email'
    },
    {
        id: 'veteran',
        isDismissable: false,
        isApplicable: ({ account }) => Boolean(verificationRequiredAccountTypes[account.accountType]),
        isComplete: ({ account }) => {
            const type = verificationRequiredAccountTypes[account.accountType];

            return !type || isVerified(account, type);
        },
        label: 'Status'
    },
    {
        id: 'organization',
        isDismissable: true,
        isApplicable: (state) =>
            state.isOrganizationRequested || (!state.hasOrganization && !state.isStaff && state.isOnDashboard),
        isComplete: (state) => state.hasOrganization && !state.isOrganizationRequested,
        label: 'Organization'
    }
];

/** The steps this account has to go through, finished or not. */
export function getApplicableSteps(state: OnboardingState): OnboardingStep[] {
    return onboardingSteps.filter((step) => step.isApplicable(state));
}

/** The first applicable step that isn't satisfied yet, or `null` when onboarding is done. */
export function getActiveStep(state: OnboardingState): OnboardingStep | null {
    return onboardingSteps.find((step) => step.isApplicable(state) && !step.isComplete(state)) ?? null;
}
