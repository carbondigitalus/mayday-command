// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';
import VerificationProvider from '@mayday-command/utils/enums/VerificationProvider.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

// Custom Modules
import { getActiveStep, getApplicableSteps, getOnboardingState, onboardingSteps } from '@/utils/onboarding/steps';

const emailVerified = {
    email: { provider: VerificationProvider.OTP, status: VerificationStatus.Verified }
};

const acme = Object.assign(new OrganizationDTO(), { id: 'org-1', name: 'Acme Org' });

/** A customer with a verified email and no organization yet, with `overrides` applied. */
const buildAccount = (overrides: Partial<AccountDTO> = {}) =>
    Object.assign(new AccountDTO(), {
        id: '1',
        membershipList: [],
        role: null,
        verifications: emailVerified,
        ...overrides
    });

const stateFor = (account: AccountDTO, options: { isOnDashboard?: boolean; isOrganizationRequested?: boolean } = {}) =>
    getOnboardingState(account, { isOnDashboard: true, isOrganizationRequested: false, ...options });

describe('onboardingSteps', () => {
    it('orders the steps email, then organization', () => {
        expect(onboardingSteps.map((step) => step.id)).toEqual(['email', 'organization']);
    });

    it('lets only the organization step be dismissed', () => {
        expect(onboardingSteps.filter((step) => step.isDismissable).map((step) => step.id)).toEqual(['organization']);
    });
});

describe('getOnboardingState', () => {
    it('reports organization membership and staff status from the account', () => {
        const orgState = stateFor(
            buildAccount({ membershipList: [{ organization: acme, role: AccountRole.OrganizationMember }] })
        );
        const staffState = stateFor(buildAccount({ role: AccountRole.PlatformAdmin }));
        const bareState = stateFor(buildAccount());

        expect(orgState).toMatchObject({ hasOrganization: true, isStaff: false });
        expect(staffState).toMatchObject({ hasOrganization: false, isStaff: true });
        expect(bareState).toMatchObject({ hasOrganization: false, isStaff: false });
    });

    it('passes the page context through', () => {
        const state = getOnboardingState(buildAccount(), { isOnDashboard: false, isOrganizationRequested: true });

        expect(state).toMatchObject({ isOnDashboard: false, isOrganizationRequested: true });
    });
});

describe('getActiveStep', () => {
    it('is the email step when the email is not verified', () => {
        expect(getActiveStep(stateFor(buildAccount({ verifications: undefined })))?.id).toBe('email');
    });

    it('is the organization step for an orgless, non-staff account on the dashboard', () => {
        expect(getActiveStep(stateFor(buildAccount()))?.id).toBe('organization');
    });

    it('does not prompt for an organization off the dashboard', () => {
        expect(getActiveStep(stateFor(buildAccount(), { isOnDashboard: false }))).toBeNull();
    });

    it('does not prompt a staff account for an organization', () => {
        expect(getActiveStep(stateFor(buildAccount({ role: AccountRole.PlatformAdmin })))).toBeNull();
    });

    it('does not prompt an account that already has an organization', () => {
        expect(
            getActiveStep(
                stateFor(
                    buildAccount({ membershipList: [{ organization: acme, role: AccountRole.OrganizationMember }] })
                )
            )
        ).toBeNull();
    });

    it('opens the organization step on request even for an account that already has one, on any page', () => {
        const account = buildAccount({
            membershipList: [{ organization: acme, role: AccountRole.OrganizationMember }]
        });

        const step = getActiveStep(stateFor(account, { isOnDashboard: false, isOrganizationRequested: true }));

        expect(step?.id).toBe('organization');
    });

    it('still puts an unverified email ahead of a requested organization', () => {
        const account = buildAccount({ verifications: undefined });

        expect(getActiveStep(stateFor(account, { isOrganizationRequested: true }))?.id).toBe('email');
    });
});

describe('getApplicableSteps', () => {
    it('lists both steps for an orgless account on the dashboard', () => {
        expect(getApplicableSteps(stateFor(buildAccount())).map((step) => step.id)).toEqual(['email', 'organization']);
    });

    it('omits the organization step when it is not needed', () => {
        const account = buildAccount({
            membershipList: [{ organization: acme, role: AccountRole.OrganizationMember }]
        });

        expect(getApplicableSteps(stateFor(account)).map((step) => step.id)).toEqual(['email']);
    });
});
