// NPM Modules
import { SchemaObject } from '@nestjs/swagger';

/** What a route answers when it has done what was asked and has nothing else to return. */
const successSchema: SchemaObject = {
    properties: { status: { enum: ['success'], type: 'string' } },
    required: ['status'],
    type: 'object'
};
export default successSchema;
