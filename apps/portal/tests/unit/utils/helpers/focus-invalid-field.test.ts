import { focusFirstInvalidField } from '@/utils/helpers/focus-invalid-field';

describe('focusFirstInvalidField', () => {
    const buildForm = (markup: string) => {
        const form = document.createElement('form');

        form.innerHTML = markup;
        document.body.appendChild(form);

        return form;
    };

    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('focuses the first field marked invalid, not a later one', () => {
        const form = buildForm(
            '<input name="a" /><input name="b" aria-invalid="true" /><input name="c" aria-invalid="true" />'
        );

        focusFirstInvalidField(form);

        expect(document.activeElement).toBe(form.querySelector('[name="b"]'));
    });

    it('ignores a field marked as not invalid', () => {
        const form = buildForm('<input name="a" aria-invalid="false" /><input name="b" aria-invalid="true" />');

        focusFirstInvalidField(form);

        expect(document.activeElement).toBe(form.querySelector('[name="b"]'));
    });

    it('focuses the visible button of a select whose hidden native copy is marked invalid', () => {
        const form = buildForm(
            '<input name="a" /><div data-slot="base"><div aria-hidden="true"><select name="role" aria-invalid="true"></select></div><button aria-haspopup="listbox" type="button">Role</button></div>'
        );

        focusFirstInvalidField(form);

        expect(document.activeElement).toBe(form.querySelector('button'));
    });

    it('does nothing when no field is invalid', () => {
        const form = buildForm('<input name="a" />');

        focusFirstInvalidField(form);

        expect(document.activeElement).toBe(document.body);
    });
});
