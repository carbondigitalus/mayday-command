// NPM Modules
import { OmitType, PartialType } from '@nestjs/swagger';

// Custom Modules
import Team from 'src/database/team.entity';

/** Every editable Team field optional, matching this codebase's PATCH convention. `id` is never accepted, so a
 * body can't redirect the update to another team, and members change only through the member routes. The dates
 * are set by the database, so they aren't accepted or documented here. Setting `isActive` to false is how a
 * team is retired: teams are never deleted. */
export default class TeamUpdateDTO extends PartialType(
    OmitType(Team, ['accountList', 'createdOn', 'id', 'updatedOn'])
) {}
