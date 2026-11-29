// Custom Modules
import { businessContactSchema } from '@mayday-command/utils/schema/BusinessContact.schema';
import { directoryContactSchema } from '@mayday-command/utils/schema/DirectoryContact.schema';
import { nonProfitContactSchema } from '@mayday-command/utils/schema/NonProfitContact.schema';
import { podcastContactSchema } from '@mayday-command/utils/schema/PodcastContact.schema';
import {
    isValidPhoneNumber,
    phoneNumberErrorMessage,
    phoneNumberSchema
} from '@mayday-command/utils/schema/shared/Phone.schema';

describe('isValidPhoneNumber', () => {
    it.each([
        '(202) 555-0123',
        '202-555-0123',
        '202.555.0123',
        '202 555 0123',
        '2025550123',
        '(202)555-0123',
        '1-202-555-0123',
        '+1 202 555 0123',
        '+12025550123',
        '+1 (202) 555-0123'
    ])('accepts the US format %s', (value) => {
        expect(isValidPhoneNumber(value)).toBe(true);
    });

    it.each(['(123) 123-1234', '123-456-7890', '(555) 555-5555', '000-000-0000'])(
        'accepts the placeholder number %s, since only the format is checked',
        (value) => {
            expect(isValidPhoneNumber(value)).toBe(true);
        }
    );

    it.each([
        '202-555-012',
        '202-555-01234',
        '555-0123',
        '(202) 555-01x3',
        'not a number',
        '++1 202 555 0123',
        '202+555+0123',
        '',
        '   '
    ])('rejects %j', (value) => {
        expect(isValidPhoneNumber(value)).toBe(false);
    });

    it('accepts an 11-digit number only when it starts with 1', () => {
        expect(isValidPhoneNumber('1 202 555 0123')).toBe(true);
        expect(isValidPhoneNumber('2 202 555 0123')).toBe(false);
    });

    it('reads a number without a + using the selected country', () => {
        expect(isValidPhoneNumber('(704) 750-0963', { country: 'CA' })).toBe(true);
        expect(isValidPhoneNumber('(704) 750-0963', { country: 'USA' })).toBe(true);
        expect(isValidPhoneNumber('(704) 750-0963', { country: '' })).toBe(true);
    });

    it('accepts 7 to 15 digits without a + for a country outside North America', () => {
        expect(isValidPhoneNumber('020 7946 0958', { country: 'GB' })).toBe(true);
        expect(isValidPhoneNumber('7946095', { country: 'GB' })).toBe(true);
        expect(isValidPhoneNumber('794609', { country: 'GB' })).toBe(false);
        expect(isValidPhoneNumber('1234567890123456', { country: 'GB' })).toBe(false);
    });

    it('accepts a + number whatever country is selected', () => {
        expect(isValidPhoneNumber('+1 704 750 0963', { country: 'CA' })).toBe(true);
        expect(isValidPhoneNumber('+44 20 7946 0958', { country: 'US' })).toBe(true);
    });

    it('limits a + number to 8 to 15 digits and rejects a leading 0 country code', () => {
        expect(isValidPhoneNumber('+1234567')).toBe(false);
        expect(isValidPhoneNumber('+12345678')).toBe(true);
        expect(isValidPhoneNumber('+123456789012345')).toBe(true);
        expect(isValidPhoneNumber('+1234567890123456')).toBe(false);
        expect(isValidPhoneNumber('+0 202 555 0123')).toBe(false);
    });
});

describe('phoneNumberErrorMessage', () => {
    it('tells the person the expected format, and each example it gives is accepted', () => {
        expect(phoneNumberErrorMessage).toContain('(202) 555-0123');
        expect(phoneNumberErrorMessage).toContain('+1 202 555 0123');
        expect(isValidPhoneNumber('(202) 555-0123')).toBe(true);
        expect(isValidPhoneNumber('+1 202 555 0123')).toBe(true);
    });
});

describe('phoneNumberSchema', () => {
    it('uses the descriptive error message', () => {
        const result = phoneNumberSchema().safeParse('202-555-012');

        expect(result.success).toBe(false);
        expect(result.error?.issues[0].message).toBe(phoneNumberErrorMessage);
    });

    it('accepts a valid number', () => {
        expect(phoneNumberSchema().safeParse('(202) 555-0123').success).toBe(true);
    });
});

describe.each([
    ['podcast', podcastContactSchema],
    ['business', businessContactSchema],
    ['nonprofit', nonProfitContactSchema],
    ['directory', directoryContactSchema]
])('%s contact schema phone', (_name, schema) => {
    it.each(['(123) 123-1234', '(202) 555-0123', '202-555-0123', '202.555.0123', '2025550123', '+1 202 555 0123'])(
        'accepts %s with no country selected',
        (phone) => {
            expect(schema.safeParse({ phone, addressCountry: '' }).success).toBe(true);
        }
    );

    it('accepts a + number whatever country is selected', () => {
        expect(schema.safeParse({ phone: '+1 202 555 0123', addressCountry: 'CA' }).success).toBe(true);
    });

    it('treats an empty phone number as valid', () => {
        expect(schema.safeParse({ phone: '' }).success).toBe(true);
    });

    it('rejects a bad number with the descriptive message on the phone field', () => {
        const result = schema.safeParse({ phone: '202-555-012', addressCountry: 'US' });

        expect(result.success).toBe(false);
        expect(result.error?.issues[0].path).toEqual(['phone']);
        expect(result.error?.issues[0].message).toBe(phoneNumberErrorMessage);
    });
});
