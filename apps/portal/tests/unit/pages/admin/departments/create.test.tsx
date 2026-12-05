// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminDepartmentCreatePage from '../../../../../src/pages/admin/departments/create';

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../../src/components/molecules/forms/department/create.molecule', () => ({
    __esModule: true,
    default: () => <p>department form</p>
}));

describe('AdminDepartmentCreatePage', () => {
    it('shows the create department form under its heading', () => {
        render(<AdminDepartmentCreatePage />);

        expect(screen.getByRole('heading', { name: 'Create Department' })).toBeTruthy();
        expect(screen.getByText('department form')).toBeTruthy();
    });
});
