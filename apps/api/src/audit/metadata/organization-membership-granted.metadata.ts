// NPM Modules
import { IsEnum, IsIn, isUUID, Validate, ValidationArguments, ValidatorConstraint } from 'class-validator';
import type { ValidatorConstraintInterface } from 'class-validator';

// Shared Modules
import { organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import AuditGrantSource from 'src/utils/enums/AuditGrantSource.enum';

/** Holds when the invitation ID is a UUID for a grant from an invitation, and is absent for any other grant. */
@ValidatorConstraint({ name: 'invitationIDMatchesSource' })
class InvitationIDMatchesSource implements ValidatorConstraintInterface {
    /** The message when it doesn't hold. */
    defaultMessage() {
        return 'invitationId must be a UUID for an invitation, and left out for any other source';
    }

    /** Whether `value` fits the `source` next to it. */
    validate(value: unknown, { object }: ValidationArguments) {
        const { source } = object as OrganizationMembershipGrantedMetadata;

        return source === AuditGrantSource.Invitation ? isUUID(value) : value === undefined;
    }
}

/** The metadata of `organization.membership.granted`. Every field an event may carry is declared here, and nothing
 * else is stored. */
export default class OrganizationMembershipGrantedMetadata {
    /** The invitation that was accepted. Present for an invitation, and absent for any other source. */
    @Validate(InvitationIDMatchesSource)
    invitationId?: string;

    /** The role the account was given in the organization. */
    @IsIn(organizationRoles)
    role: AccountRole;

    /** Where the grant came from. */
    @IsEnum(AuditGrantSource)
    source: AuditGrantSource;
}
