// Shared Modules
import AccountType from '@mayday-command/utils/enums/AccountType.enum';
import VerificationProvider from '@mayday-command/utils/enums/VerificationProvider.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

// Custom Modules
import { getActiveStep, getApplicableSteps, getOnboardingState, onboardingSteps } from '@/utils/onboarding/steps';

const emailVerified = {
    email: { provider: VerificationProvider.OTP, status: VerificationStatus.Verified }
};

const veteranVerified = {
    veteran: { provider: VerificationProvider.Manual, status: VerificationStatus.Verified }
};

const organizationAccess = {
    status: 'active',
    role: { name: 'admin', module: { key: 'organization' } },
    organization: { id: 'org-1', name: 'Acme Org' }
};

const platformAdminAccess = { status: 'active', role: { name: 'admin', module: { key: 'platform' } } };

const buildAccount = (overrides: Record<string, unknown> = {}): any => ({
    id: '1',
    accountType: AccountType.Civilian,
    accessList: [],
    verifications: emailVerified,
    ...overrides
});

const stateFor = (account: any, options: { isOnDashboard?: boolean; isOrganizationRequested?: boolean } = {}) =>
    getOnboardingState(account, { isOnDashboard: true, isOrganizationRequested: false, ...options });

describe('onboardingSteps', () => {
    it('orders the steps email, then veteran status, then organization', () => {
        expect(onboardingSteps.map((step) => step.id)).toEqual(['email', 'veteran', 'organization']);
    });

    it('lets only the organization step be dismissed', () => {
        expect(onboardingSteps.filter((step) => step.isDismissable).map((step) => step.id)).toEqual(['organization']);
    });
});

describe('getOnboardingState', () => {
    it('reports organization access and staff status from the account', () => {
        const orgState = stateFor(buildAccount({ accessList: [organizationAccess] }));
        const staffState = stateFor(buildAccount({ accessList: [platformAdminAccess] }));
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
        const account = buildAccount({ verifications: undefined });

        expect(getActiveStep(stateFor(account))?.id).toBe('email');
    });

    it('treats a pending email record as unverified', () => {
        const account = buildAccount({
            verifications: { email: { provider: VerificationProvider.OTP, status: VerificationStatus.Pending } }
        });

        expect(getActiveStep(stateFor(account))?.id).toBe('email');
    });

    it('puts email ahead of an unverified Veteran status', () => {
        const account = buildAccount({ accountType: AccountType.Veteran, verifications: undefined });

        expect(getActiveStep(stateFor(account))?.id).toBe('email');
    });

    it('is the veteran step for a Veteran with a verified email but no verified status', () => {
        const account = buildAccount({ accountType: AccountType.Veteran });

        expect(getActiveStep(stateFor(account))?.id).toBe('veteran');
    });

    it('is the veteran step for a Dependent whose dependent record is not verified', () => {
        const account = buildAccount({ accountType: AccountType.Dependent });

        expect(getActiveStep(stateFor(account))?.id).toBe('veteran');
    });

    it('moves past the veteran step once that status is verified', () => {
        const account = buildAccount({
            accountType: AccountType.Veteran,
            verifications: { ...emailVerified, ...veteranVerified }
        });

        expect(getActiveStep(stateFor(account))?.id).toBe('organization');
    });

    it('never asks a Civilian for veteran status', () => {
        expect(getActiveStep(stateFor(buildAccount()))?.id).toBe('organization');
        expect(getApplicableSteps(stateFor(buildAccount())).map((step) => step.id)).toEqual(['email', 'organization']);
    });

    it('is the organization step for an orgless, non-staff account on the dashboard', () => {
        expect(getActiveStep(stateFor(buildAccount()))?.id).toBe('organization');
    });

    it('does not prompt for an organization off the dashboard', () => {
        expect(getActiveStep(stateFor(buildAccount(), { isOnDashboard: false }))).toBeNull();
    });

    it('does not prompt a staff account for an organization', () => {
        const account = buildAccount({ accessList: [platformAdminAccess] });

        expect(getActiveStep(stateFor(account))).toBeNull();
    });

    it('does not prompt an account that already has an organization', () => {
        const account = buildAccount({ accessList: [organizationAccess] });

        expect(getActiveStep(stateFor(account))).toBeNull();
    });

    it('opens the organization step on request even for an account that already has one, on any page', () => {
        const account = buildAccount({ accessList: [organizationAccess] });

        const step = getActiveStep(stateFor(account, { isOnDashboard: false, isOrganizationRequested: true }));

        expect(step?.id).toBe('organization');
    });

    it('still puts an unmet earlier step ahead of a requested organization', () => {
        const account = buildAccount({ verifications: undefined });

        expect(getActiveStep(stateFor(account, { isOrganizationRequested: true }))?.id).toBe('email');
    });

    it('is null once every applicable step is satisfied', () => {
        const account = buildAccount({
            accountType: AccountType.Veteran,
            accessList: [organizationAccess],
            verifications: { ...emailVerified, ...veteranVerified }
        });

        expect(getActiveStep(stateFor(account))).toBeNull();
    });
});

describe('getApplicableSteps', () => {
    it('lists all three steps for an unverified Veteran on the dashboard', () => {
        const account = buildAccount({ accountType: AccountType.Veteran, verifications: undefined });

        expect(getApplicableSteps(stateFor(account)).map((step) => step.id)).toEqual([
            'email',
            'veteran',
            'organization'
        ]);
    });

    it('omits the organization step when it is not needed', () => {
        const account = buildAccount({ accessList: [organizationAccess] });

        expect(getApplicableSteps(stateFor(account)).map((step) => step.id)).toEqual(['email']);
    });
});
