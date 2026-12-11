// Custom Modules
import AccountRole from '../enums/AccountRole.enum';

/** Roles that run the install rather than belong to a customer organization. They reach every organization's routes
 * without being a member. */
export const platformRoles: AccountRole[] = [AccountRole.PlatformAdmin, AccountRole.PlatformAgent];

/** Roles held within one customer organization. A role in one organization gives nothing in another. */
export const organizationRoles: AccountRole[] = [AccountRole.OrganizationAdmin, AccountRole.OrganizationMember];

/** Roles that manage a customer organization: its own organization admins (who must belong to it) and platform
 * staff (who reach every organization). */
export const organizationManagerRoles: AccountRole[] = [AccountRole.OrganizationAdmin, ...platformRoles];

/** Roles that let an account skip the "you need an org" prompt even with zero organizations: staff access the
 * platform through their staff role, not a personally-owned organization. */
export const staffAccessRoles: AccountRole[] = [AccountRole.PlatformAdmin];

/** How each {@link AccountRole} is described to people: its display name, and one sentence on what someone with it
 * can do. The API's invitation email and the portal's member and invitation lists use it. */
export const accountRoleDetails: Record<AccountRole, { description: string; label: string }> = {
    [AccountRole.OrganizationAdmin]: {
        description: "As an admin, you can manage your organization's members and see all of its tickets.",
        label: 'Organization Admin'
    },
    [AccountRole.OrganizationMember]: {
        description: 'You can open support tickets and follow your own requests.',
        label: 'Organization Member'
    },
    [AccountRole.PlatformAdmin]: {
        description: 'As an admin, you manage agents, departments and settings.',
        label: 'Platform Admin'
    },
    [AccountRole.PlatformAgent]: {
        description: 'As an agent, you work tickets.',
        label: 'Platform Agent'
    }
};
