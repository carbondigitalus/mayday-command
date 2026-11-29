// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import NonProfitCreatePage from '@/pages/nonprofit/create';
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
    NonProfitCreateForm: function MockNonProfitCreateForm(props: {
        organization: any;
        onFormSubmit: () => void;
        onFormResponseReceived: () => void;
    }) {
        return (
            <div data-testid='nonprofit-create-form' data-organization-name={props.organization?.name}>
                <button onClick={props.onFormSubmit}>Submit</button>
                <button onClick={props.onFormResponseReceived}>Response Received</button>
            </div>
        );
    }
}));

describe('NonProfitCreatePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the portal template with the NonProfit title', () => {
            render(<NonProfitCreatePage />);

            expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'NonProfit');
        });

        it('renders the Create NonProfit heading', () => {
            render(<NonProfitCreatePage />);

            expect(screen.getByText('Create NonProfit')).toBeTruthy();
        });

        it('renders the nonprofit create form with the organization from context', () => {
            render(
                <OrganizationContext.Provider
                    value={{
                        organization: { id: 'org-1', name: 'Acme Org' } as any,
                        organizationList: [],
                        openCreateOrganizationModal: jest.fn()
                    }}
                >
                    <NonProfitCreatePage />
                </OrganizationContext.Provider>
            );

            expect(screen.getByTestId('nonprofit-create-form')).toHaveAttribute('data-organization-name', 'Acme Org');
        });

        it('does not render the spinner by default', () => {
            render(<NonProfitCreatePage />);

            expect(screen.queryByTestId('spinner')).toBeNull();
        });
    });

    describe('handleFormSubmit', () => {
        it('shows the spinner when the form is submitted', async () => {
            render(<NonProfitCreatePage />);

            await act(async () => {
                fireEvent.click(screen.getByText('Submit'));
            });

            expect(screen.getByTestId('spinner')).toBeTruthy();
        });
    });

    describe('handleFormResponseReceived', () => {
        it('hides the spinner when a form response is received', async () => {
            render(<NonProfitCreatePage />);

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
