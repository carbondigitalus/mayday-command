/** Moves focus to the first field in `form` that is marked invalid, so a visitor lands where the problem is after a
 * failed submit. Call it once the fields have drawn as invalid, such as from a `setState` callback. Does nothing when
 * no field is invalid. */
export function focusFirstInvalidField(form: HTMLFormElement): void {
    form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
}
