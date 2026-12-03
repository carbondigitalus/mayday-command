// NPM Modules
import { render } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminIndexPage, { getServerSideProps } from '../../../../src/pages/admin';

describe('AdminIndexPage', () => {
    it('redirects to the accounts section, temporarily', async () => {
        await expect(getServerSideProps()).resolves.toEqual({
            redirect: { destination: '/admin/accounts', permanent: false }
        });
    });

    it('renders nothing', () => {
        const { container } = render(<AdminIndexPage />);

        expect(container.innerHTML).toBe('');
    });
});
