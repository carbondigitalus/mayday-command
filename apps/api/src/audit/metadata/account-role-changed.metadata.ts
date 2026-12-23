// NPM Modules
import { IsEnum, Validate, ValidationArguments, ValidatorConstraint } from 'class-validator';
import type { ValidatorConstraintInterface } from 'class-validator';

// Shared Modules
import { organizationRoles, platformRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import RoleChangeScope from 'src/utils/enums/RoleChangeScope.enum';

/** Holds when the role is one the scope allows: an organization role for the organization scope, and a platform role
 * or none (null) for the platform scope. */
@ValidatorConstraint({ name: 'roleMatchesScope' })
class RoleMatchesScope implements ValidatorConstraintInterface {
    /** The message when it doesn't hold. */
    defaultMessage() {
        return 'must be an organization role for the organization scope, and a platform role or null for the platform scope';
    }

    /** Whether `value` is a role the `scope` next to it allows. */
    validate(value: unknown, { object }: ValidationArguments) {
        const { scope } = object as AccountRoleChangedMetadata;

        if (scope === RoleChangeScope.Organization) {
            return organizationRoles.includes(value as AccountRole);
        }

        return scope === RoleChangeScope.Platform && (value === null || platformRoles.includes(value as AccountRole));
    }
}

/** Holds when the new role isn't the one it replaces, so an unchanged role can't be recorded as a change. */
@ValidatorConstraint({ name: 'differsFromPreviousRole' })
class DiffersFromPreviousRole implements ValidatorConstraintInterface {
    /** The message when it doesn't hold. */
    defaultMessage() {
        return 'must differ from previousRole';
    }

    /** Whether `value` is not the previous role. */
    validate(value: unknown, { object }: ValidationArguments) {
        return value !== (object as AccountRoleChangedMetadata).previousRole;
    }
}

/** The metadata of `account.role.changed`. Every field an event may carry is declared here, and nothing else is
 * stored. */
export default class AccountRoleChangedMetadata {
    /** The role after the change. Null for a platform account left with no role. */
    @Validate(RoleMatchesScope)
    @Validate(DiffersFromPreviousRole)
    newRole: AccountRole | null;

    /** The role before the change. Null for a platform account that had no role. */
    @Validate(RoleMatchesScope)
    previousRole: AccountRole | null;

    /** Where the role applies. */
    @IsEnum(RoleChangeScope)
    scope: RoleChangeScope;
}
