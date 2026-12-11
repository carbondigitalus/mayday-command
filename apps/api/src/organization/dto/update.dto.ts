// NPM Modules
import { OmitType, PartialType } from '@nestjs/swagger';

// Custom Modules
import Organization from 'src/database/organization.entity';

/** Every editable Organization field optional, matching this codebase's PATCH convention. `id` is never accepted, so
 * a body can't redirect the update to another organization; `isActive` changes only through deactivation, and `logo`
 * only through the logo upload. The dates are set by the database, and members change only through the member
 * routes, so none of those fields is accepted or documented here. */
export default class OrganizationUpdateDTO extends PartialType(
    OmitType(Organization, ['membershipList', 'createdOn', 'id', 'isActive', 'logo', 'updatedOn'])
) {}
