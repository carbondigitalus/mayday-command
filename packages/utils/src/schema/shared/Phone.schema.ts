// NPM Modules
import { z } from 'zod';

interface PhoneNumberOptions {
    country?: string;
}

/** What a phone number is checked against when the caller gives no options: the United States. */
const defaultPhoneNumberOptions: PhoneNumberOptions = { country: 'US' };

/** Shown wherever a phone number is rejected, so the person knows what to enter. Both examples are accepted by
 * {@link isValidPhoneNumber}. */
export const phoneNumberErrorMessage =
    'Enter your phone number with area code, for example (202) 555-0123, or include the country code, for example +1 202 555 0123.';

/** Countries that share the North American numbering plan, where a number is 10 digits (or 11 with a leading 1). */
const northAmericanCountries = new Set(['', 'CA', 'CAN', 'US', 'USA']);

const allowedCharacters = /^\+?[\d\s().-]+$/;

/**
 * Checks that a phone number is written in a usable format. It does not check whether the number exists, since a
 * directory form shouldn't turn away a placeholder or a number from an area code newly put into service.
 *
 * - Digits may be separated by spaces, hyphens, dots, or parentheses: `(202) 555-0123`, `202-555-0123`, `2025550123`.
 * - A leading "+" starts an international number: 8 to 15 digits, not beginning with 0.
 * - Without a "+", `country` says what to expect: 10 digits (or 11 starting with 1) for the United States and Canada,
 *   and 7 to 15 digits for any other country.
 */
export function isValidPhoneNumber(value: string, options: PhoneNumberOptions = defaultPhoneNumberOptions) {
    const trimmed = value.trim();

    if (!allowedCharacters.test(trimmed)) {
        return false;
    }

    const digits = trimmed.replace(/\D/g, '');

    if (trimmed.startsWith('+')) {
        return digits.length >= 8 && digits.length <= 15 && !digits.startsWith('0');
    }

    if (northAmericanCountries.has((options.country ?? '').toUpperCase())) {
        return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
    }

    return digits.length >= 7 && digits.length <= 15;
}

export function phoneNumberSchema(options: PhoneNumberOptions = defaultPhoneNumberOptions) {
    return z.string().refine((value) => isValidPhoneNumber(value, options), phoneNumberErrorMessage);
}
