// Custom Modules
import { passwordSchema } from '../../../../src/schema/shared/Password.schema';

describe('passwordSchema', () => {
    it.each(['Sup3rSecure!', `Aa1!${'a'.repeat(56)}`])('accepts %s', (password) => {
        expect(passwordSchema.safeParse(password).success).toBe(true);
    });

    it.each([
        ['11 characters', 'Sup3rSecur!'],
        ['61 characters', `Aa1!${'a'.repeat(57)}`],
        ['no uppercase letter', 'sup3rsecure!'],
        ['no lowercase letter', 'SUP3RSECURE!'],
        ['no number', 'SuperSecure!'],
        ['no special character', 'Sup3rSecure1']
    ])('rejects %s', (_, password) => {
        expect(passwordSchema.safeParse(password).success).toBe(false);
    });
});
