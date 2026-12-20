// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import TicketTagCreateForm from '@/components/molecules/forms/ticket-tag/create.molecule';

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

function field(label: RegExp) {
    return screen.getByRole<HTMLInputElement>('textbox', { name: label });
}

function type(label: RegExp, value: string) {
    fireEvent.change(field(label), { target: { value } });
}

async function submit() {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'Create ticket tag' }));
    });
}

describe('TicketTagCreateForm', () => {
    let log: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        mockAxios.mockResolvedValue({});
        log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        log.mockRestore();
    });

    it('fills the slug in from the label until the slug is typed in', () => {
        render(<TicketTagCreateForm />);

        type(/Label/, 'Needs parts');
        expect(field(/Slug/).value).toBe('needs-parts');

        type(/Slug/, 'parts');
        type(/Label/, 'Waiting on parts');
        expect(field(/Slug/).value).toBe('parts');
    });

    it('creates the ticket tag and returns to the list', async () => {
        render(<TicketTagCreateForm />);
        type(/Label/, 'Needs parts');

        await submit();

        expect(mockAxios).toHaveBeenCalledWith({
            data: { label: 'Needs parts', slug: 'needs-parts' },
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket-tag`,
            withCredentials: true
        });
        expect(Router.push).toHaveBeenCalledWith('/admin/ticket-tags');
    });

    it('asks for both fields and sends nothing when they are blank', async () => {
        render(<TicketTagCreateForm />);

        await submit();

        expect(screen.getByText('Please enter a label.')).toBeTruthy();
        expect(screen.getByText('Please enter a slug.')).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();

        type(/Label/, 'Urgent');

        expect(screen.queryByText('Please enter a slug.')).toBeNull();
    });

    it('reports a taken slug on the field, keeping the message until the slug changes', async () => {
        mockAxios.mockRejectedValueOnce({ response: { status: 409 } });
        render(<TicketTagCreateForm />);
        type(/Label/, 'Urgent');
        type(/Slug/, 'rush');

        await submit();
        type(/Label/, 'Very urgent');

        expect(screen.getByText('That slug is already in use.')).toBeTruthy();
        expect(Router.push).not.toHaveBeenCalled();

        type(/Slug/, 'very-urgent');

        expect(screen.queryByText('That slug is already in use.')).toBeNull();
    });

    it("shows the API's message for any other failure", async () => {
        mockAxios.mockRejectedValueOnce({ response: { data: { message: ['slug is not valid.'] }, status: 400 } });
        render(<TicketTagCreateForm />);
        type(/Label/, 'Urgent');

        await submit();

        expect(screen.getByText('slug is not valid.')).toBeTruthy();
    });
});
