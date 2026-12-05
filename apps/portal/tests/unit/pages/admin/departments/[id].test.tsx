// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AdminDepartmentPage from '../../../../../src/pages/admin/departments/[id]';

/** Stands in for `axios`, which the page calls as a function with a config object. */
const mockAxios = jest.fn();

/** The query of the router the page is given. A test changes it to act as Next filling in the ID. */
let mockQuery: { id?: string } = {};

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    withRouter: (Component: React.ComponentType<{ router: { query: { id?: string } } }>) =>
        function MockWithRouter() {
            return <Component router={{ query: mockQuery }} />;
        }
}));

jest.mock('../../../../../src/components/templates', () => ({
    AdminTemplate: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../../../../../src/components/molecules/forms/department/details.molecule', () => ({
    __esModule: true,
    default: ({ onSaved }: { onSaved: (department: { name: string }) => void }) => (
        <button onClick={() => onSaved({ name: 'Facilities' })}>save</button>
    )
}));

jest.mock('../../../../../src/components/molecules/forms/department/members.molecule', () => ({
    __esModule: true,
    default: ({ departmentID, memberList }: { departmentID: string; memberList: { id: string }[] }) => (
        <p>
            members of {departmentID}: {memberList.length}
        </p>
    )
}));

/** Shows every panel; the tabs' own behaviour is covered by `URLTabs`' tests. */
jest.mock('../../../../../src/components/molecules/url-tabs.molecule', () => ({
    __esModule: true,
    default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('@heroui/react', () => ({
    Alert: ({ description }: { description?: string }) => <div role='alert'>{description}</div>,
    Tab: ({ children, title }: { children?: React.ReactNode; title?: string }) => (
        <section aria-label={title}>{children}</section>
    )
}));

const answer = { data: { data: { code: 'buildings', id: 'dept-1', isActive: true, name: 'Buildings' } } };

/** Renders the page for dept-1 and lets its load finish. */
async function renderPage() {
    mockQuery = { id: 'dept-1' };

    await act(async () => {
        render(<AdminDepartmentPage />);
    });
}

describe('AdminDepartmentPage', () => {
    beforeEach(() => {
        mockAxios.mockReset();
        mockQuery = {};
    });

    it('loads the department, and shows its new name once saved', async () => {
        mockAxios.mockResolvedValueOnce(answer);

        await renderPage();

        expect(mockAxios).toHaveBeenCalledWith({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department/dept-1`,
            withCredentials: true
        });
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Buildings');
        expect(screen.getByRole('region', { name: 'Details' }).textContent).toBe('save');
        expect(screen.getByRole('region', { name: 'Members' }).textContent).toBe('members of dept-1: 0');

        fireEvent.click(screen.getByRole('button', { name: 'save' }));

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Facilities');
    });

    it('waits for the ID, then loads once Next fills it in', async () => {
        mockAxios.mockResolvedValueOnce(answer);
        const { rerender } = render(<AdminDepartmentPage />);

        expect(mockAxios).not.toHaveBeenCalled();
        expect(screen.getByText('Loading department...')).toBeTruthy();

        mockQuery = { id: 'dept-1' };
        await act(async () => {
            rerender(<AdminDepartmentPage />);
        });

        expect(mockAxios).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Buildings');
    });

    it('shows an error when the load fails', async () => {
        const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Department not found.' } } });

        await renderPage();

        expect(screen.getByText('Department not found.')).toBeTruthy();
        expect(screen.queryByText('Loading department...')).toBeNull();
        log.mockRestore();
    });
});
