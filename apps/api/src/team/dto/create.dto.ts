// NPM Modules
import { IsNotEmpty, IsString, Matches } from 'class-validator';

// Custom Modules
import slugPattern from 'src/utils/constants/slug';

/** The body of `POST /team`. A team starts active with no members; members are added through
 * `POST /team/member/:teamID`. */
export default class TeamCreateDTO {
    /** The team's display name, such as `Buildings`. */
    @IsString()
    @IsNotEmpty()
    name: string;

    /** The team's unique short label, such as `buildings`, used by email subject triggers. */
    @Matches(slugPattern, {
        message: 'code can only use lowercase letters, numbers and single hyphens, such as it-support.'
    })
    @IsString()
    @IsNotEmpty()
    code: string;
}
