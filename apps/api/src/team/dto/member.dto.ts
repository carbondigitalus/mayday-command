// NPM Modules
import { IsNotEmpty, IsUUID } from 'class-validator';

/** The body of `POST /team/member/:teamID` and `DELETE /team/member/:teamID`. */
export default class TeamMemberDTO {
    /** The platform admin or agent to add to, or remove from, the team. */
    @IsUUID()
    @IsNotEmpty()
    accountID: string;
}
