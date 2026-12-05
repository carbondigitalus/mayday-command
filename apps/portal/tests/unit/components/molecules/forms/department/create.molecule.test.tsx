// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import DepartmentCreateForm from '@/components/molecules/forms/department/create.molecule';

/** Stands in for `axios`, which the form calls as a function with a config object. */
const mockAxios = jest.fn();

jest.mock('axios', () => ({
    __esModule: true,
    default: (...args: unknown[]) => mockAxios(...args)
}));

jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: jest.fn() }
}));

function type(label: RegExp, value: string) {
    fireEvent.change(screen.getByRole('textbox', { name: label }), { target: { value } });
}

async function submit() {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'Create department' }));
    });
}

/** Renders the form, fills in both fields and submits it. */
async function fillAndSubmit(name: string, code: string) {
    render(<DepartmentCreateForm />);
    type(/Name/, name);
    type(/Code/, code);
    await submit();
}

describe('DepartmentCreateForm', () => {
    let log: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        log.mockRestore();
    });

    it('creates the department and returns to the list', async () => {
        mockAxios.mockResolvedValueOnce({});

        await fillAndSubmit('IT Support', 'it-support');

        expect(mockAxios).toHaveBeenCalledWith({
            data: { code: 'it-support', name: 'IT Support' },
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department`,
            withCredentials: true
        });
        expect(Router.push).toHaveBeenCalledWith('/admin/departments');
    });

    it('asks for both fields and sends nothing when they are blank', async () => {
        await fillAndSubmit(' ', '');

        expect(screen.getByText('Please enter a department name.')).toBeTruthy();
        expect(screen.getByText('Please enter a department code.')).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();
    });

    it('reports a taken code on the field, and lets a new code be sent', async () => {
        mockAxios.mockRejectedValueOnce({ response: { status: 409 } });
        mockAxios.mockResolvedValueOnce({});

        await fillAndSubmit('Buildings', 'buildings');

        expect(screen.getByText('That code is already in use.')).toBeTruthy();
        expect(Router.push).not.toHaveBeenCalled();

        type(/Code/, 'buildings-2');

        expect(screen.queryByText('That code is already in use.')).toBeNull();

        await submit();

        expect(Router.push).toHaveBeenCalledWith('/admin/departments');
    });

    it("shows the API's message for any other failure", async () => {
        mockAxios.mockRejectedValueOnce({ response: { data: { message: ['code is not valid.'] }, status: 400 } });

        await fillAndSubmit('Buildings', 'Bad Code');

        expect(screen.getByText('code is not valid.')).toBeTruthy();
    });
});
