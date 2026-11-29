// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import VeteranStep from '@/components/organisms/onboarding/veteran.step';

jest.mock('@heroui/react', () => ({
    Button: ({ children, onPress, as, ...props }: any) =>
        as === 'a' ? (
            <a {...props}>{children}</a>
        ) : (
            <button onClick={onPress} {...props}>
                {children}
            </button>
        ),
    ModalBody: ({ children }: any) => <div>{children}</div>,
    ModalHeader: ({ children }: any) => <div>{children}</div>
}));

const buildProps = (overrides: Record<string, unknown> = {}) => ({
    account: { id: '1' } as any,
    onBusyChange: jest.fn(),
    onClose: jest.fn(),
    onLogout: jest.fn(),
    onStepComplete: jest.fn().mockResolvedValue(undefined),
    ...overrides
});

describe('VeteranStep', () => {
    it('explains that verification is required and links to the verification page', () => {
        render(<VeteranStep {...buildProps()} />);

        expect(screen.getByText('Verification Required')).toBeTruthy();
        expect(screen.getByText('Verify Now').closest('a')).toHaveAttribute('href', 'https://veterandb.com/verify');
    });

    it('does not claim a failed check before one has happened', () => {
        render(<VeteranStep {...buildProps()} />);

        expect(screen.queryByText('Your verification has not been completed yet.')).toBeNull();
    });

    it('re-reads the account when Check Status is pressed, showing the spinner while it does', async () => {
        const props = buildProps();
        render(<VeteranStep {...props} />);

        await act(async () => {
            fireEvent.click(screen.getByText('Check Status'));
        });

        expect(props.onStepComplete).toHaveBeenCalledTimes(1);
        expect(props.onBusyChange).toHaveBeenNthCalledWith(1, true);
        expect(props.onBusyChange).toHaveBeenNthCalledWith(2, false);
    });

    it('says verification is still outstanding when the step is still showing after a check', async () => {
        render(<VeteranStep {...buildProps()} />);

        await act(async () => {
            fireEvent.click(screen.getByText('Check Status'));
        });

        expect(screen.getByText('Your verification has not been completed yet.')).toBeTruthy();
    });
});
