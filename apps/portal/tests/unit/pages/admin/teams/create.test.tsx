// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminTeamCreatePage from '../../../../../src/pages/admin/teams/create';

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../../src/components/molecules/forms/team/create.molecule', () => ({
    __esModule: true,
    default: () => <p>team form</p>
}));

describe('AdminTeamCreatePage', () => {
    it('shows the create team form under its heading', () => {
        render(<AdminTeamCreatePage />);

        expect(screen.getByRole('heading', { name: 'Create Team' })).toBeTruthy();
        expect(screen.getByText('team form')).toBeTruthy();
    });
});
