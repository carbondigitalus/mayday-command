/** Moves focus to the first field in `form` that is marked invalid, so a visitor lands where the problem is after a
 * failed submit. Call it once the fields have drawn as invalid, such as from a `setState` callback. A HeroUI select
 * keeps a hidden native copy of itself that carries the invalid mark, so focus goes to the visible button beside it
 * instead. Does nothing when no field is invalid. */
export function focusFirstInvalidField(form: HTMLFormElement): void {
    const field = form.querySelector<HTMLElement>('[aria-invalid="true"]');

    if (!field) {
        return;
    }

    if (field.closest('[aria-hidden="true"]')) {
        field.closest('[data-slot="base"]')?.querySelector<HTMLElement>('button[aria-haspopup="listbox"]')?.focus();
        return;
    }

    field.focus();
}
