import { render, screen } from '@testing-library/react';
import * as React from 'react';

import { fieldErrorProps } from '@/utils/helpers/field-error';

describe('fieldErrorProps', () => {
    it('marks a field invalid and gives its message as an alert', () => {
        const props = fieldErrorProps({ email: 'Please enter a valid email.' }, 'email');

        render(<div>{props.errorMessage}</div>);

        expect(props.isInvalid).toBe(true);
        expect(screen.getByRole('alert').textContent).toBe('Please enter a valid email.');
    });

    it('leaves a field with no message valid, with nothing to show', () => {
        const props = fieldErrorProps({ email: 'Please enter a valid email.' }, 'password');

        expect(props.isInvalid).toBe(false);
        expect(props.errorMessage).toBeUndefined();
    });

    it('treats an emptied message as valid, the way a form clears one field', () => {
        const props = fieldErrorProps({ email: '' }, 'email');

        expect(props.isInvalid).toBe(false);
        expect(props.errorMessage).toBeUndefined();
    });
});
