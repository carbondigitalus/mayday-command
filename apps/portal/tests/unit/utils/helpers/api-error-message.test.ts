// Custom Modules
import { formatWait, getAPIErrorMessage, getRetryAfterSeconds } from '../../../../src/utils/helpers/api-error-message';

describe('formatWait', () => {
    it.each([
        [1, '1 second'],
        [45, '45 seconds'],
        [60, '1 minute'],
        [61, '2 minutes'],
        [900, '15 minutes']
    ])('puts %s seconds as "%s", rounding up so it is never short', (seconds, expected) => {
        expect(formatWait(seconds)).toBe(expected);
    });
});

describe('getRetryAfterSeconds', () => {
    it('reads the figure the API puts in the body', () => {
        expect(getRetryAfterSeconds({ response: { data: { retryAfterSeconds: 42 } } })).toBe(42);
    });

    it('reads the Retry-After header when the body has none', () => {
        expect(getRetryAfterSeconds({ response: { headers: { 'retry-after': '900' } } })).toBe(900);
    });

    it('prefers the body over the header', () => {
        expect(
            getRetryAfterSeconds({ response: { data: { retryAfterSeconds: 5 }, headers: { 'retry-after': '900' } } })
        ).toBe(5);
    });

    it('is undefined when nothing names a wait, or the header is not a number', () => {
        expect(getRetryAfterSeconds({})).toBeUndefined();
        expect(getRetryAfterSeconds({ response: { headers: { 'retry-after': 'soon' } } })).toBeUndefined();
        expect(getRetryAfterSeconds({ response: { data: { retryAfterSeconds: 0 } } })).toBeUndefined();
    });
});

describe('getAPIErrorMessage', () => {
    it('keeps the API message for an ordinary error', () => {
        expect(
            getAPIErrorMessage({ response: { data: { message: 'Email or password incorrect.' }, status: 403 } })
        ).toBe('Email or password incorrect.');
    });

    it('joins validation messages sent as a list', () => {
        expect(getAPIErrorMessage({ response: { data: { message: ['Bad email.', 'Bad name.'] }, status: 400 } })).toBe(
            'Bad email. Bad name.'
        );
    });

    it('keeps the API wording for its own 429s, which already say what to do', () => {
        expect(
            getAPIErrorMessage({
                response: {
                    data: {
                        message: 'Too many incorrect passwords. Please try again in 15 minutes.',
                        retryAfterSeconds: 900
                    },
                    status: 429
                }
            })
        ).toBe('Too many incorrect passwords. Please try again in 15 minutes.');
    });

    it("replaces the throttler's raw wording, with the wait from the Retry-After header", () => {
        expect(
            getAPIErrorMessage({
                response: {
                    data: { message: 'ThrottlerException: Too Many Requests' },
                    headers: { 'retry-after': '840' },
                    status: 429
                }
            })
        ).toBe('Too many attempts. Please try again in 14 minutes.');
    });

    it('still reads kindly when a throttled response names no wait', () => {
        expect(
            getAPIErrorMessage({
                response: { data: { message: 'ThrottlerException: Too Many Requests' }, status: 429 }
            })
        ).toBe('Too many attempts. Please wait a few minutes and try again.');
    });

    it('falls back to the error message, then to a generic one', () => {
        expect(getAPIErrorMessage({ message: 'Network Error' })).toBe('Network Error');
        expect(getAPIErrorMessage({})).toBe('Something went wrong.');
    });
});
