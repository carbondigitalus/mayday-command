// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** How each {@link AccountRole} is described to people: its display name, and one sentence on what someone with it
 * can do. The invitation email shows both. Only the API reads it for now; it moves to `packages/utils` once the
 * portal needs the same wording. */
const accountRoleDetails: Record<AccountRole, { description: string; label: string }> = {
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
export default accountRoleDetails;
