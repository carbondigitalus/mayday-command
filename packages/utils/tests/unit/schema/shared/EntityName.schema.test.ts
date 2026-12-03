// Custom Modules
import { entityNameSchema } from '../../../../src/schema/shared/EntityName.schema';

describe('entityNameSchema', () => {
    it.each(['Abc', 'Acme 24', 'a'.repeat(60)])('accepts "%s"', (name) => {
        expect(entityNameSchema.safeParse(name).success).toBe(true);
    });

    it.each([
        ['Ab', 'Name should be at least 3 characters.'],
        ['a'.repeat(61), 'Name should be no more than 60 characters.'],
        ['Acme & Co', 'Name should not include special characters.']
    ])('rejects "%s"', (name, message) => {
        expect(entityNameSchema.safeParse(name).error?.issues[0].message).toBe(message);
    });
});
