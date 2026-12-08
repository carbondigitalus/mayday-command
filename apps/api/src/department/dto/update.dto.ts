// NPM Modules
import { OmitType, PartialType } from '@nestjs/swagger';

// Custom Modules
import Department from 'src/database/department.entity';

/** Every editable Department field optional, matching this codebase's PATCH convention. `id` is never accepted, so a
 * body can't redirect the update to another department, and members change only through the member routes. The dates
 * are set by the database, so they aren't accepted or documented here. Setting `isActive` to false is how a
 * department is retired: departments are never deleted. */
export default class DepartmentUpdateDTO extends PartialType(
    OmitType(Department, ['accountList', 'createdOn', 'id', 'updatedOn'])
) {}
