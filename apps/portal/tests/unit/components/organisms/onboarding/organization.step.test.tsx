// NPM Modules
import { fireEvent, render, screen } from '@testing-library/react';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import OrganizationStep from '@/components/organisms/onboarding/organization.step';

jest.mock('next/router', () => ({
    __esModule: true,
    default: { push: jest.fn() }
}));

jest.mock('@heroui/react', () => ({
    Button: ({ children, onPress, ...props }: any) => (
        <button onClick={onPress} {...props}>
            {children}
        </button>
    ),
    ModalBody: ({ children }: any) => <div>{children}</div>,
    ModalHeader: ({ children }: any) => <div>{children}</div>
}));

const mockOrganizationCreateForm = jest.fn();
jest.mock('components/molecules/forms', () => ({
    OrganizationCreateForm: (props: any) => {
        mockOrganizationCreateForm(props);
        return (
            <div data-testid='organization-create-form'>
                <button onClick={props.onFormSubmit}>Form Submit</button>
                <button onClick={props.onFormResponseReceived}>Form Response Received</button>
                <button onClick={props.onSuccess}>Form Success</button>
            </div>
        );
    }
}));

const defaultProps = {
    account: { id: '1' } as any,
    onBusyChange: jest.fn(),
    onClose: jest.fn(),
    onLogout: jest.fn(),
    onStepComplete: jest.fn()
};

describe('OrganizationStep', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('opens on the choice screen by default', () => {
            render(<OrganizationStep {...defaultProps} />);

            expect(screen.getByText('Organizations Required')).toBeTruthy();
            expect(screen.getByText('Create an Organization')).toBeTruthy();
            expect(screen.getByText("I'm Joining an Organization")).toBeTruthy();
            expect(screen.queryByTestId('organization-create-form')).toBeNull();
        });

        it('opens straight to the create view when initialView is "create"', () => {
            render(<OrganizationStep {...defaultProps} initialView='create' />);

            expect(screen.getByText('Create Organization')).toBeTruthy();
            expect(screen.getByTestId('organization-create-form')).toBeTruthy();
        });
    });

    describe('handleCreateClick', () => {
        it('switches to the create view', () => {
            render(<OrganizationStep {...defaultProps} />);

            fireEvent.click(screen.getByText('Create an Organization'));

            expect(screen.getByText('Create Organization')).toBeTruthy();
            expect(screen.getByTestId('organization-create-form')).toBeTruthy();
        });
    });

    describe('handleCreated', () => {
        // jsdom's window.location.reload cannot be spied on, so this confirms
        // the form's onSuccess is wired to a handler that runs without
        // throwing and does not report the step as complete (the reload does
        // that), silencing jsdom's expected "not implemented" noise.
        it('reloads the page instead of reporting the step complete', () => {
            const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
            render(<OrganizationStep {...defaultProps} initialView='create' />);

            fireEvent.click(screen.getByText('Form Success'));

            expect(defaultProps.onStepComplete).not.toHaveBeenCalled();

            consoleErrorSpy.mockRestore();
        });
    });

    describe('handleJoinClick', () => {
        it('closes the modal and navigates to the invites tab', () => {
            render(<OrganizationStep {...defaultProps} />);

            fireEvent.click(screen.getByText("I'm Joining an Organization"));

            expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
            expect(Router.push).toHaveBeenCalledWith('/account?tab=invites');
        });
    });

    describe('busy state', () => {
        it('reports busy as soon as the create form submits', () => {
            render(<OrganizationStep {...defaultProps} initialView='create' />);

            fireEvent.click(screen.getByText('Form Submit'));

            expect(defaultProps.onBusyChange).toHaveBeenCalledWith(true);
        });

        it('reports idle once a form response is received', () => {
            render(<OrganizationStep {...defaultProps} initialView='create' />);

            fireEvent.click(screen.getByText('Form Response Received'));

            expect(defaultProps.onBusyChange).toHaveBeenCalledWith(false);
        });
    });
});
