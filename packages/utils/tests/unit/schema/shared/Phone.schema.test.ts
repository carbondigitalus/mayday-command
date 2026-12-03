// Custom Modules
import {
    isValidPhoneNumber,
    phoneNumberErrorMessage,
    phoneNumberSchema
} from '../../../../src/schema/shared/Phone.schema';

describe('isValidPhoneNumber', () => {
    it.each(['(202) 555-0123', '202-555-0123', '202.555.0123', ' 2025550123 ', '1 202 555 0123', '+44 20 7946 0958'])(
        'accepts "%s" by default',
        (value) => {
            expect(isValidPhoneNumber(value)).toBe(true);
        }
    );

    it.each([
        ['letters', '202-CALL-NOW'],
        ['too few digits', '555-0123'],
        ['11 digits not starting with 1', '22025550123'],
        ['a short international number', '+1234567'],
        ['a long international number', '+1234567890123456'],
        ['an international number starting with 0', '+0123456789']
    ])('rejects %s', (_, value) => {
        expect(isValidPhoneNumber(value)).toBe(false);
    });

    it.each(['CA', 'can', 'usa', ''])('expects 10 digits for the country "%s"', (country) => {
        expect(isValidPhoneNumber('2025550123', { country })).toBe(true);
        expect(isValidPhoneNumber('5550123', { country })).toBe(false);
    });

    it('treats a missing country as North American', () => {
        expect(isValidPhoneNumber('5550123', {})).toBe(false);
    });

    it.each([
        ['5550123', true],
        ['123456789012345', true],
        ['555012', false],
        ['1234567890123456', false]
    ])('allows 7 to 15 digits elsewhere: %s', (value, expected) => {
        expect(isValidPhoneNumber(value, { country: 'GB' })).toBe(expected);
    });
});

describe('phoneNumberSchema', () => {
    it('accepts a valid number', () => {
        expect(phoneNumberSchema().safeParse('(202) 555-0123').success).toBe(true);
    });

    it('explains what to enter when it rejects one', () => {
        expect(phoneNumberSchema().safeParse('123').error?.issues[0].message).toBe(phoneNumberErrorMessage);
    });

    it('applies the country given', () => {
        expect(phoneNumberSchema({ country: 'GB' }).safeParse('5550123').success).toBe(true);
    });
});
