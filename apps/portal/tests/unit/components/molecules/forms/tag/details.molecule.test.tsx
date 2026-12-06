// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import TagDetailsForm from '@/components/molecules/forms/tag/details.molecule';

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

/** HeroUI's button ripple loads its animation with a dynamic import, which Jest can't run. */
jest.mock('@heroui/ripple', () => ({
    Ripple: () => null,
    useRipple: () => ({ onClear: jest.fn(), onPress: jest.fn(), ripples: [] })
}));

const tag = { id: 'tag-1', label: 'Needs parts', slug: 'needs-parts', ticketCount: 4 };
const tagURL = `${process.env.NEXT_PUBLIC_API_URL}/tag/tag-1`;
const onSaved = jest.fn();

function field(label: RegExp) {
    return screen.getByRole<HTMLInputElement>('textbox', { name: label });
}

function type(label: RegExp, value: string) {
    fireEvent.change(field(label), { target: { value } });
}

async function submit() {
    await act(async () => {
        fireEvent.submit(screen.getByRole('form', { name: 'Edit tag' }));
    });
}

async function click(name: string) {
    await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
    });
}

describe('TagDetailsForm', () => {
    let log: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        mockAxios.mockResolvedValue({ data: { data: tag } });
        log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    });

    afterEach(() => {
        log.mockRestore();
    });

    it('saves both fields, leaving the slug alone when only the label changes', async () => {
        render(<TagDetailsForm onSaved={onSaved} tag={tag} />);
        type(/Label/, ' Waiting on parts ');
        expect(field(/Slug/).value).toBe('needs-parts');

        await submit();

        expect(mockAxios).toHaveBeenCalledWith({
            data: { label: 'Waiting on parts', slug: 'needs-parts' },
            method: 'patch',
            url: tagURL,
            withCredentials: true
        });
        expect(onSaved).toHaveBeenCalledWith(tag);
        expect(screen.getByRole('status').textContent).toBe('Tag saved.');

        type(/Slug/, 'parts');

        expect(screen.queryByRole('status')).toBeNull();
    });

    it('sends nothing while a field is blank', async () => {
        render(<TagDetailsForm onSaved={onSaved} tag={{ id: 'tag-1' }} />);

        await submit();

        expect(screen.getByText('Please enter a label.')).toBeTruthy();
        expect(screen.getByText('Please enter a slug.')).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();
    });

    it.each([
        [{ status: 409 }, 'That slug is already in use.'],
        [{ data: { message: 'Tag not found.' }, status: 404 }, 'Tag not found.']
    ])('shows why a save failed', async (response, message) => {
        mockAxios.mockRejectedValueOnce({ response });
        render(<TagDetailsForm onSaved={onSaved} tag={tag} />);

        await submit();

        expect(screen.getByText(message)).toBeTruthy();
        expect(onSaved).not.toHaveBeenCalled();
    });

    it.each([
        [4, '4 tickets'],
        [1, '1 ticket'],
        [undefined, '0 tickets']
    ])('says how many tickets lose the tag before deleting (%s)', async (ticketCount, text) => {
        render(<TagDetailsForm onSaved={onSaved} tag={{ ...tag, ticketCount }} />);

        await click('Delete Tag');

        expect(screen.getByText(`This removes the tag from ${text} and can't be undone.`)).toBeTruthy();
        expect(mockAxios).not.toHaveBeenCalled();
    });

    it('deletes only after confirming, then returns to the list', async () => {
        render(<TagDetailsForm onSaved={onSaved} tag={tag} />);
        await click('Delete Tag');
        await click('Cancel');
        expect(mockAxios).not.toHaveBeenCalled();

        await click('Delete Tag');
        await click('Yes, Delete');

        expect(mockAxios).toHaveBeenCalledWith({ method: 'delete', url: tagURL, withCredentials: true });
        expect(Router.push).toHaveBeenCalledWith('/admin/tags');
    });

    it('stays on the page when the delete fails', async () => {
        mockAxios.mockRejectedValueOnce({ response: { data: { message: 'Tag not found.' } } });
        render(<TagDetailsForm onSaved={onSaved} tag={tag} />);
        await click('Delete Tag');

        await click('Yes, Delete');

        expect(screen.getByText('Tag not found.')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Delete Tag' })).toBeTruthy();
        expect(Router.push).not.toHaveBeenCalled();
    });
});
