/** The shape of an Axios error this reads; anything else falls back to a generic message. */
interface APIError {
    message?: string;
    response?: {
        data?: { message?: string | string[]; retryAfterSeconds?: number };
        headers?: Record<string, string | undefined>;
        status?: number;
    };
}

/** The throttler's own wording for a refused request, which means nothing to a user. */
const throttlerMessage = 'ThrottlerException';

/**
 * How many seconds the API says to wait before trying again, from its body
 * (`retryAfterSeconds`, sent with the account and 2FA lockouts) or the
 * `Retry-After` header (sent when an IP is throttled). Undefined when it
 * names none.
 */
export function getRetryAfterSeconds(error: APIError): number | undefined {
    const fromBody = error.response?.data?.retryAfterSeconds;
    const fromHeader = Number(error.response?.headers?.['retry-after']);

    if (typeof fromBody === 'number' && fromBody > 0) {
        return fromBody;
    }

    return Number.isFinite(fromHeader) && fromHeader > 0 ? fromHeader : undefined;
}

/** "45 seconds", "1 minute", "15 minutes" - rounded up, so it is never shorter than the real wait. */
export function formatWait(seconds: number): string {
    if (seconds < 60) {
        return `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
    }

    const minutes = Math.ceil(seconds / 60);

    return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
}

/**
 * The message to show for a failed API call. The API's own wording is kept
 * where it is already written for people (lockouts, validation, wrong
 * password). A throttled request (429) is put into plain words, with how
 * long to wait when the API says.
 */
export function getAPIErrorMessage(error: APIError): string {
    const message = error.response?.data?.message;
    const text = Array.isArray(message) ? message.join(' ') : message;

    if (error.response?.status === 429 && (!text || text.startsWith(throttlerMessage))) {
        const seconds = getRetryAfterSeconds(error);

        return seconds
            ? `Too many attempts. Please try again in ${formatWait(seconds)}.`
            : 'Too many attempts. Please wait a few minutes and try again.';
    }

    return text ?? error.message ?? 'Something went wrong.';
}
