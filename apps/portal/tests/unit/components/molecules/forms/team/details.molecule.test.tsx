// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import TeamDetailsForm from '@/components/molecules/forms/team/details.molecule';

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

const team = { code: 'buildings', id: 'team-1', isActive: true, name: 'Buildings' };
const onSaved = jest.fn();

function type(label: RegExp, value: string) {
    fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value } });
}

function toggleActive() {
    fireEvent.click(screen.getByRole('switch', { name: 'Active' }));
}

async function submit() {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'Edit team' }));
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
        url: `${process.env.NEXT_PUBLIC_API_URL}/team/team-1`,
        withCredentials: true
    };
}

describe('TeamDetailsForm', () => {
    let log: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        mockAxios.mockResolvedValue({ data: { data: team } });
        log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        log.mockRestore();
    });

    it('saves the changed fields and says so, until something changes again', async () => {
        render(<TeamDetailsForm onSaved={onSaved} team={team} />);
        type(/Name/, ' Facilities ');
        type(/Code/, 'facilities');

        await submit();

        expect(mockAxios).toHaveBeenCalledWith(request({ code: 'facilities', isActive: true, name: 'Facilities' }));
        expect(onSaved).toHaveBeenCalledWith(team);
        expect(screen.getByRole('status').textContent).toBe('Team saved.');

        type(/Name/, 'Facility');

        expect(screen.queryByRole('status')).toBeNull();
    });

    it('sends nothing while a field is blank, even after confirming a deactivation', async () => {
        render(<TeamDetailsForm onSaved={onSaved} team={team} />);
        type(/Name/, ' ');
        await submit();

        expect(screen.getByText('Please enter a team name.')).toBeTruthy();

        type(/Name/, 'Buildings');
        toggleActive();
        await submit();
        type(/Code/, '');
        await click('Yes, Deactivate');

        expect(screen.getByText('Please enter a team code.')).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();
    });

    it('asks before deactivating', async () => {
        render(<TeamDetailsForm onSaved={onSaved} team={team} />);
        toggleActive();
        await submit();

        expect(screen.getByText(/returns its active tickets/)).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();

        await click('Yes, Deactivate');

        expect(mockAxios).toHaveBeenCalledWith(request({ code: 'buildings', isActive: false, name: 'Buildings' }));
        expect(screen.queryByText(/returns its active tickets/)).toBeNull();
    });

    it('stays active when the deactivation is cancelled', async () => {
        render(<TeamDetailsForm onSaved={onSaved} team={team} />);
        toggleActive();
        await submit();

        await click('Cancel');

        expect(screen.getByRole<HTMLInputElement>('switch', { name: 'Active' }).checked).toBe(true);
        expect(mockAxios).not.toHaveBeenCalled();
    });

    it('reactivates without asking', async () => {
        render(<TeamDetailsForm onSaved={onSaved} team={{ id: 'team-1', isActive: false }} />);
        type(/Name/, 'Buildings');
        type(/Code/, 'buildings');
        toggleActive();

        await submit();

        expect(mockAxios).toHaveBeenCalledWith(request({ code: 'buildings', isActive: true, name: 'Buildings' }));
    });

    it('reports a taken code on the field', async () => {
        mockAxios.mockRejectedValueOnce({ response: { status: 409 } });
        render(<TeamDetailsForm onSaved={onSaved} team={team} />);

        await submit();

        expect(screen.getByText('That code is already in use.')).toBeTruthy();
        expect(onSaved).not.toHaveBeenCalled();
    });

    it("shows the API's message for any other failure", async () => {
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Team not found.' }, status: 404 } });
        render(<TeamDetailsForm onSaved={onSaved} team={team} />);

        await submit();

        expect(screen.getByText('Team not found.')).toBeTruthy();
    });
});
