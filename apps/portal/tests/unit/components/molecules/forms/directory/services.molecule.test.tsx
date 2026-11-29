import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

import DirectoryServicesForm from '@/components/molecules/forms/directory/services.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, type = 'button', ...props }: any) => (
        <button type={type} onClick={onPress} {...props}>
            {children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='directory-services-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, type, defaultValue, errorMessage, onValueChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                defaultValue={defaultValue}
                onChange={(e) => onValueChange?.(e.target.value)}
            />
            {errorMessage && <span>{errorMessage}</span>}
        </div>
    ),
    Textarea: ({ label, name, defaultValue }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <textarea id={name} name={name} defaultValue={defaultValue} />
        </div>
    )
}));

const mockOnFormResponseReceived = jest.fn();
const mockOnFormSubmit = jest.fn();

const directory = {
    id: 'dir-1',
    services: [
        {
            name: 'Consulting',
            price: 100,
            description: 'Consulting services',
            pageURL: 'https://example.com/consulting'
        }
    ]
};

const defaultProps = {
    directory: directory as any,
    onFormResponseReceived: mockOnFormResponseReceived,
    onFormSubmit: mockOnFormSubmit
};

describe('DirectoryServicesForm', () => {
    let consoleErrorSpy: jest.SpyInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.useRealTimers();
        consoleErrorSpy.mockRestore();
    });

    it('renders the initial service item with its values', () => {
        render(<DirectoryServicesForm {...defaultProps} />);

        expect(screen.getByText('Service Item: 1')).toBeTruthy();
        expect(screen.getByLabelText('Name')).toHaveValue(directory.services[0].name);
        expect(screen.getByLabelText('Price')).toHaveValue(String(directory.services[0].price));
        expect(screen.getByLabelText('Description')).toHaveValue(directory.services[0].description);
        expect(screen.getByLabelText('Website Service Page URL')).toHaveValue(directory.services[0].pageURL);
    });

    it('parses a service item stored as a JSON string', () => {
        const stringifiedService = JSON.stringify({
            name: 'Stringified',
            price: 50,
            description: 'A stringified service',
            pageURL: ''
        });

        render(
            <DirectoryServicesForm
                {...defaultProps}
                directory={{ id: 'dir-2', services: [stringifiedService] } as any}
            />
        );

        expect(screen.getByLabelText('Name')).toHaveValue('Stringified');
    });

    it('shows an empty string for a null field value', () => {
        render(
            <DirectoryServicesForm
                {...defaultProps}
                directory={
                    {
                        id: 'dir-3',
                        services: [
                            {
                                name: null,
                                price: null,
                                description: null,
                                pageURL: null
                            }
                        ]
                    } as any
                }
            />
        );

        expect(screen.getByLabelText('Name')).toHaveValue('');
    });

    it('adds a new empty service item when Add Service is clicked', () => {
        render(<DirectoryServicesForm {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Add Service' }));

        expect(screen.getByText('Service Item: 2')).toBeTruthy();
        expect(screen.getAllByLabelText('Name')).toHaveLength(2);
        expect(screen.getAllByLabelText('Name')[1]).toHaveValue('');
    });

    it('deletes a service item when Delete Service is clicked', () => {
        render(<DirectoryServicesForm {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Add Service' }));
        expect(screen.getAllByText(/Service Item:/)).toHaveLength(2);

        fireEvent.click(screen.getAllByRole('button', { name: 'Delete Service' })[0]);

        expect(screen.getAllByText(/Service Item:/)).toHaveLength(1);
    });

    it('validates the service page URL on submit', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        render(<DirectoryServicesForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Website Service Page URL'), {
            target: { value: 'not-a-url' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-services-form' }));
        });

        expect(screen.getByText('Please format link correctly, with no trailing slash.')).toBeTruthy();

        fireEvent.change(screen.getByLabelText('Website Service Page URL'), {
            target: { value: 'https://example.com/new-page' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-services-form' }));
        });

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('treats an empty service page URL as valid', () => {
        render(<DirectoryServicesForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Website Service Page URL'), {
            target: { value: 'not-a-url' }
        });
        fireEvent.change(screen.getByLabelText('Website Service Page URL'), {
            target: { value: '' }
        });

        expect(screen.queryByText('Please format link correctly, with no trailing slash.')).toBeNull();
    });

    it('submits the updated services on success', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryServicesForm {...defaultProps} />);

        fireEvent.change(screen.getByLabelText('Name'), {
            target: { value: 'Updated Consulting' }
        });
        fireEvent.change(screen.getByLabelText('Price'), {
            target: { value: '200' }
        });
        fireEvent.change(screen.getByLabelText('Description'), {
            target: { value: 'Updated description' }
        });
        fireEvent.change(screen.getByLabelText('Website Service Page URL'), {
            target: { value: 'https://example.com/updated' }
        });

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-services-form' }));
        });

        expect(mockOnFormSubmit).toHaveBeenCalledWith(true);
        expect(mockedAxios).toHaveBeenCalledWith({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/directory/${directory.id}/`,
            data: {
                servicesStringify: JSON.stringify([
                    {
                        name: 'Updated Consulting',
                        description: 'Updated description',
                        price: 200,
                        pageURL: 'https://example.com/updated'
                    }
                ])
            },
            withCredentials: true
        });
        expect(screen.queryByRole('alert')).toBeNull();

        await act(async () => {
            jest.advanceTimersByTime(1000);
        });
    });

    it('submits an empty services array when all services are deleted', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(<DirectoryServicesForm {...defaultProps} />);

        fireEvent.click(screen.getByRole('button', { name: 'Delete Service' }));

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-services-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: { servicesStringify: JSON.stringify([]) }
            })
        );
    });

    it('defaults price to 0 and other fields to empty strings when form data is absent', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);
        const formDataGetSpy = jest.spyOn(FormData.prototype, 'get').mockReturnValue(null);

        render(<DirectoryServicesForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-services-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                data: {
                    servicesStringify: JSON.stringify([
                        {
                            name: '',
                            description: '',
                            price: 0,
                            pageURL: ''
                        }
                    ])
                }
            })
        );

        formDataGetSpy.mockRestore();
    });

    it('shows an error alert and calls onFormResponseReceived on failure', async () => {
        mockedAxios.mockRejectedValue(new Error('Update failed'));

        render(<DirectoryServicesForm {...defaultProps} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-services-form' }));
        });

        expect(screen.getByText('Error Received')).toBeTruthy();
        expect(screen.getByText('Update failed')).toBeTruthy();
        expect(mockOnFormResponseReceived).toHaveBeenCalledWith(true);
    });

    it('does not throw when the optional callbacks are absent', async () => {
        mockedAxios.mockResolvedValue({ statusText: 'OK' } as any);

        render(
            <DirectoryServicesForm
                directory={directory as any}
                onFormResponseReceived={undefined}
                onFormSubmit={undefined}
            />
        );

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'directory-services-form' }));
        });

        expect(mockedAxios).toHaveBeenCalled();
    });
});
