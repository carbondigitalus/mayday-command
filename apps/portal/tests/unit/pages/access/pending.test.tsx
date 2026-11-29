// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccessPendingQueuePage from '@/pages/access/pending';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, onPress, isDisabled, isLoading, ...props }: any) => (
        <button onClick={onPress} disabled={isDisabled} {...props}>
            {isLoading ? 'Loading...' : children}
        </button>
    )
}));

jest.mock('components/templates', () => ({
    PortalTemplate: function MockPortalTemplate(props: { children: React.ReactNode; pageTitle: string }) {
        return (
            <div data-testid='portal-template' data-page-title={props.pageTitle}>
                {props.children}
            </div>
        );
    }
}));

const accessList = [
    {
        id: 'access-1',
        account: {
            firstName: 'Jane',
            lastName: 'Doe',
            email: 'jane@mayday-command.com'
        },
        role: { label: 'Course Instructor' }
    },
    {
        id: 'access-2',
        account: {
            firstName: 'John',
            lastName: 'Smith',
            email: 'john@mayday-command.com'
        },
        role: { label: 'Magazine Columnist' }
    }
];

describe('AccessPendingQueuePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the portal template with the Approval Queue title', async () => {
            mockedAxios.mockResolvedValue({ data: { data: [] } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Approval Queue');
        });

        it('shows a loading message while the queue is being fetched', () => {
            mockedAxios.mockReturnValue(new Promise(() => undefined));

            render(<AccessPendingQueuePage />);

            expect(screen.getByText('Loading pending requests...')).toBeTruthy();
        });

        it('fetches the pending access queue on mount', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/pending`,
                withCredentials: true
            });
        });

        it('renders a row for each pending request', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            expect(screen.getByText('Jane Doe')).toBeTruthy();
            expect(screen.getByText('jane@mayday-command.com')).toBeTruthy();
            expect(screen.getByText('Course Instructor')).toBeTruthy();
            expect(screen.getByText('John Smith')).toBeTruthy();
            expect(screen.getByText('Magazine Columnist')).toBeTruthy();
        });

        it('shows an empty state when there are no pending requests', async () => {
            mockedAxios.mockResolvedValue({ data: { data: [] } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            expect(screen.getByText('No pending requests.')).toBeTruthy();
        });

        it('shows an error message when the fetch fails', async () => {
            mockedAxios.mockRejectedValue({
                response: { data: { message: 'Forbidden.' } }
            });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            expect(screen.getByText('Forbidden.')).toBeTruthy();
        });

        it('shows a default error message when the fetch failure carries no response', async () => {
            mockedAxios.mockRejectedValue(new Error('Network Error'));

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            expect(screen.getByText('Unable to load pending requests.')).toBeTruthy();
        });
    });

    describe('handleApproveClick', () => {
        it('removes the row on a successful approval', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            mockedAxios.mockResolvedValueOnce({ statusText: 'OK' });

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Approve' })[0]);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'patch',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/access-1/approve`,
                withCredentials: true
            });
            expect(screen.queryByText('Jane Doe')).toBeNull();
            expect(screen.getByText('John Smith')).toBeTruthy();
        });

        it('shows an error message when the approval fails', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            mockedAxios.mockRejectedValueOnce({
                response: { data: { message: 'Cannot approve.' } }
            });

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Approve' })[0]);
            });

            expect(screen.getByText('Cannot approve.')).toBeTruthy();
            expect(screen.getByText('Jane Doe')).toBeTruthy();
        });

        it('shows a default error message when the approval failure carries no response', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            mockedAxios.mockRejectedValueOnce(new Error('Network Error'));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Approve' })[0]);
            });

            expect(screen.getByText('Unable to approve that request.')).toBeTruthy();
        });
    });

    describe('handleRejectClick', () => {
        it('removes the row on a successful rejection', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            mockedAxios.mockResolvedValueOnce({ statusText: 'OK' });

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Reject' })[0]);
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'delete',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/access-1`,
                withCredentials: true
            });
            expect(screen.queryByText('Jane Doe')).toBeNull();
            expect(screen.getByText('John Smith')).toBeTruthy();
        });

        it('shows an error message when the rejection fails', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            mockedAxios.mockRejectedValueOnce({
                response: { data: { message: 'Cannot reject.' } }
            });

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Reject' })[0]);
            });

            expect(screen.getByText('Cannot reject.')).toBeTruthy();
            expect(screen.getByText('Jane Doe')).toBeTruthy();
        });

        it('shows a default error message when the rejection failure carries no response', async () => {
            mockedAxios.mockResolvedValue({ data: { data: accessList } });

            await act(async () => {
                render(<AccessPendingQueuePage />);
            });

            mockedAxios.mockRejectedValueOnce(new Error('Network Error'));

            await act(async () => {
                fireEvent.click(screen.getAllByRole('button', { name: 'Reject' })[0]);
            });

            expect(screen.getByText('Unable to reject that request.')).toBeTruthy();
        });
    });
});
