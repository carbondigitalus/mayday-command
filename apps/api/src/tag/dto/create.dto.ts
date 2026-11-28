// NPM Modules
import { IsNotEmpty, IsString, Matches } from 'class-validator';

// Custom Modules
import slugPattern from 'src/utils/constants/slug';

/** The body of `POST /tag`. */
export default class TagCreateDTO {
    /** The tag's unique short identifier, such as `needs-parts`. Ticket history records it. */
    @Matches(slugPattern, {
        message: 'slug can only use lowercase letters, numbers and single hyphens, such as needs-parts.'
    })
    @IsString()
    @IsNotEmpty()
    slug: string;

    /** The tag's display text, such as `Needs parts`. */
    @IsString()
    @IsNotEmpty()
    label: string;
}
