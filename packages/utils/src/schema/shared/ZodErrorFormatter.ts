// NPM Modules
import { z } from 'zod';

/**
 * Maps a ZodError's issues to a flat { fieldName: message } record, keyed by the
 * dot-joined path (e.g. "email", or "services.0.pageURL" for a nested array field),
 * for forms to feed directly into per-field error props (e.g. HeroUI's
 * `isInvalid`/`errorMessage`). Framework-agnostic by design.
 */
export function flattenZodError(error: z.ZodError): Record<string, string> {
    const fieldErrors: Record<string, string> = {};

    for (const issue of error.issues) {
        const field = issue.path.join('.');
        if (field && !fieldErrors[field]) {
            fieldErrors[field] = issue.message;
        }
    }

    return fieldErrors;
}
