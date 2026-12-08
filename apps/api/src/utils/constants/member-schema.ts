// NPM Modules
import { SchemaObject } from '@nestjs/swagger';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

/** The fields of an account that member lists return, whether of an organization or of a department. */
const memberSchema: SchemaObject = {
    properties: {
        email: { format: 'email', type: 'string' },
        firstName: { type: 'string' },
        id: { format: 'uuid', type: 'string' },
        lastName: { type: 'string' },
        role: { enum: Object.values(AccountRole), nullable: true, type: 'string' }
    },
    required: ['email', 'firstName', 'id', 'lastName', 'role'],
    type: 'object'
};
export default memberSchema;
