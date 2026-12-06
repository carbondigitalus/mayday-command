// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTagCreatePage from '../../../../../src/pages/admin/tags/create';

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../../src/components/molecules/forms/tag/create.molecule', () => ({
    __esModule: true,
    default: () => <p>tag form</p>
}));

describe('AdminTagCreatePage', () => {
    it('shows the create tag form under its heading', () => {
        render(<AdminTagCreatePage />);

        expect(screen.getByRole('heading', { name: 'Create Tag' })).toBeTruthy();
        expect(screen.getByText('tag form')).toBeTruthy();
    });
});
