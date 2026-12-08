// NPM Modules
import { SchemaObject } from '@nestjs/swagger';

/** What a route answers once it has set the login cookie. The token itself travels only in the cookie. */
const sessionSchema: SchemaObject = {
    properties: { status: { enum: ['success'], type: 'string' } },
    required: ['status'],
    type: 'object'
};
export default sessionSchema;
