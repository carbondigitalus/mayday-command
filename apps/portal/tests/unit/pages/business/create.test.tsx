// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import BusinessCreatePage from '@/pages/business/create';
import OrganizationContext from '@/utils/context/organization.context';

jest.mock('components/templates', () => ({
    PortalTemplate: function MockPortalTemplate(props: { children: React.ReactNode; pageTitle: string }) {
        return (
            <div data-testid='portal-template' data-page-title={props.pageTitle}>
                {props.children}
            </div>
        );
    }
}));

jest.mock('components/atoms/Spinner', () => {
    return function MockSpinner(props: { showSpinner: boolean }) {
        return props.showSpinner ? <div data-testid='spinner'>Loading...</div> : null;
    };
});

jest.mock('components/molecules/forms', () => ({
    BusinessCreateForm: function MockBusinessCreateForm(props: {
        organization: any;
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
    }) {
        return (
            <div data-testid='business-create-form' data-organization-name={props.organization?.name}>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
            </div>
        );
    }
}));

describe('BusinessCreatePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the portal template with the Business title', () => {
            render(<BusinessCreatePage />);

            expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Business');
        });

        it('renders the Create Business heading', () => {
            render(<BusinessCreatePage />);

            expect(screen.getByText('Create Business')).toBeTruthy();
        });

        it('renders the business create form with the organization from context', () => {
            render(
                <OrganizationContext.Provider
                    value={{
                        organization: { id: 'org-1', name: 'Acme Org' } as any,
                        organizationList: [],
                        openCreateOrganizationModal: jest.fn()
                    }}
                >
                    <BusinessCreatePage />
                </OrganizationContext.Provider>
            );

            expect(screen.getByTestId('business-create-form')).toHaveAttribute('data-organization-name', 'Acme Org');
        });

        it('does not render the spinner by default', () => {
            render(<BusinessCreatePage />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the form is submitted', async () => {
            render(<BusinessCreatePage />);

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<BusinessCreatePage />);

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();

            await act(async () => {
                fireEvent.click(screen.getByText('Response Received'));
            });

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });
});
