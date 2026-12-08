// NPM Modules
import { SchemaObject } from '@nestjs/swagger';

// Shared Modules
import MFAMethod from '@mayday-command/utils/enums/MFAMethod.enum';

/** What a route answers, in place of a session, when a second factor is due: no cookie is set, and the
 * `mfaToken` identifies the pending challenge to `/mfa/verify` and `/mfa/resend`. Matches `MFAChallengeResponse`. */
const mfaChallengeSchema: SchemaObject = {
    properties: {
        destination: { description: 'Where the code went, masked for display.', type: 'string' },
        mfaRequired: { enum: [true], type: 'boolean' },
        mfaToken: {
            description: 'Identifies the pending challenge to `/mfa/verify` and `/mfa/resend`.',
            type: 'string'
        },
        method: { enum: Object.values(MFAMethod), type: 'string' },
        resendAvailableAt: { format: 'date-time', type: 'string' }
    },
    required: ['destination', 'mfaRequired', 'mfaToken', 'method', 'resendAvailableAt'],
    type: 'object'
};
export default mfaChallengeSchema;
