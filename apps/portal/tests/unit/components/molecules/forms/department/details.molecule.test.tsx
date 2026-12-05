// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import DepartmentDetailsForm from '@/components/molecules/forms/department/details.molecule';

/** Stands in for `axios`, which the form calls as a function with a config object. */
const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

/** HeroUI's button ripple loads its animation with a dynamic import, which Jest can't run. */
jest.mock('@heroui/ripple', () => ({
    Ripple: () => null,
    useRipple: () => ({ onClear: jest.fn(), onPress: jest.fn(), ripples: [] })
}));

const department = { code: 'buildings', id: 'dept-1', isActive: true, name: 'Buildings' };
const onSaved = jest.fn();

function type(label: RegExp, value: string) {
    fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value } });
}

function toggleActive() {
    fireEvent.click(screen.getByRole('switch', { name: 'Active' }));
}

async function submit() {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'Edit department' }));
    });
}

async function click(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
    });
}

/** The request that saves `data`. */
function request(data: object) {
    return {
        data,
        method: 'patch',
        url: `${process.env.NEXT_PUBLIC_API_URL}/department/dept-1`,
        withCredentials: true
    };
}

describe('DepartmentDetailsForm', () => {
    let log: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        mockAxios.mockResolvedValue({ data: { data: department } });
        log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        log.mockRestore();
    });

    it('saves the changed fields and says so, until something changes again', async () => {
        render(<DepartmentDetailsForm department={department} onSaved={onSaved} />);
        type(/Name/, ' Facilities ');
        type(/Code/, 'facilities');

        await submit();

        expect(mockAxios).toHaveBeenCalledWith(request({ code: 'facilities', isActive: true, name: 'Facilities' }));
        expect(onSaved).toHaveBeenCalledWith(department);
        expect(screen.getByRole('status').textContent).toBe('Department saved.');

        type(/Name/, 'Facility');

        expect(screen.queryByRole('status')).toBeNull();
    });

    it('sends nothing while a field is blank, even after confirming a deactivation', async () => {
        render(<DepartmentDetailsForm department={department} onSaved={onSaved} />);
        type(/Name/, ' ');
        await submit();

        expect(screen.getByText('Please enter a department name.')).toBeTruthy();

        type(/Name/, 'Buildings');
        toggleActive();
        await submit();
        type(/Code/, '');
        await click('Yes, Deactivate');

        expect(screen.getByText('Please enter a department code.')).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();
    });

    it('asks before deactivating', async () => {
        render(<DepartmentDetailsForm department={department} onSaved={onSaved} />);
        toggleActive();
        await submit();

        expect(screen.getByText(/returns its active tickets/)).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();

        await click('Yes, Deactivate');

        expect(mockAxios).toHaveBeenCalledWith(request({ code: 'buildings', isActive: false, name: 'Buildings' }));
        expect(screen.queryByText(/returns its active tickets/)).toBeNull();
    });

    it('stays active when the deactivation is cancelled', async () => {
        render(<DepartmentDetailsForm department={department} onSaved={onSaved} />);
        toggleActive();
        await submit();

        await click('Cancel');

        expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Active' }).checked).toBe(true);
        expect(mockAxios).not.toHaveBeenCalled();
    });

    it('reactivates without asking', async () => {
        render(<DepartmentDetailsForm department={{ id: 'dept-1', isActive: false }} onSaved={onSaved} />);
        type(/Name/, 'Buildings');
        type(/Code/, 'buildings');
        toggleActive();

        await submit();

        expect(mockAxios).toHaveBeenCalledWith(request({ code: 'buildings', isActive: true, name: 'Buildings' }));
    });

    it('reports a taken code on the field', async () => {
        mockAxios.mockRejectedValueOnce({ response: { status: 409 } });
        render(<DepartmentDetailsForm department={department} onSaved={onSaved} />);

        await submit();

        expect(screen.getByText('That code is already in use.')).toBeTruthy();
        expect(onSaved).not.toHaveBeenCalled();
    });

    it("shows the API's message for any other failure", async () => {
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Department not found.' }, status: 404 } });
        render(<DepartmentDetailsForm department={department} onSaved={onSaved} />);

        await submit();

        expect(screen.getByText('Department not found.')).toBeTruthy();
    });
});
