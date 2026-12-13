import { render, screen } from '@testing-library/react';
import * as React from 'react';

import AccountSettingsForm from '@/components/molecules/forms/account/settings.molecule';

jest.mock('@heroui/react', () => ({
    Form: ({ children }: any) => <form>{children}</form>,
    Input: ({ label, name, defaultValue, isDisabled }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                aria-label={label}
                id={name}
                name={name}
                defaultValue={defaultValue}
                disabled={isDisabled}
                readOnly
            />
        </div>
    )
}));

describe('AccountSettingsForm', () => {
    it('renders the time zone field with its default value', () => {
        render(<AccountSettingsForm />);

        expect(screen.getByLabelText('Time Zone')).toHaveValue('Eastern Standard Time (EST)');
        expect(screen.getByLabelText('Time Zone')).toBeDisabled();
    });

    it('renders the language field with its default value', () => {
        render(<AccountSettingsForm />);

        expect(screen.getByLabelText('Language')).toHaveValue('English');
        expect(screen.getByLabelText('Language')).toBeDisabled();
    });
});
