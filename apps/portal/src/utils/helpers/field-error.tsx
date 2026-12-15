// NPM Modules
import * as React from 'react';

/** The props a HeroUI field needs to show one message from a form's `fieldErrors`. */
interface FieldErrorProps {
    /** The message, in a `role="alert"` element so a screen reader reads it when it appears. Nothing when the field is valid. */
    errorMessage?: React.ReactNode;
    isInvalid: boolean;
}

/** Marks a HeroUI field invalid and gives it the message for `field`, announced to a screen reader. Spread the result
 * onto the field: `<Input {...fieldErrorProps(this.state.fieldErrors, 'email')} />`.
 * @param fieldErrors The form's messages by field name, as `flattenZodError` makes them.
 * @param field The name of the field. */
export function fieldErrorProps(fieldErrors: Record<string, string>, field: string): FieldErrorProps {
    const message = fieldErrors[field];

    return {
        errorMessage: message ? <span role='alert'>{message}</span> : undefined,
        isInvalid: Boolean(message)
    };
}
