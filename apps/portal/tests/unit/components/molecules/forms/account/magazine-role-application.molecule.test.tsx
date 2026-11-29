// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import MagazineRoleApplicationForm from '@/components/molecules/forms/account/magazine-role-application.molecule';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isLoading, type, ...props }: any) => (
        <button type={type ?? 'button'} {...props}>
            {isLoading ? 'Loading...' : children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label='magazine-application-form' onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Textarea: ({ label, value, onValueChange, isInvalid, errorMessage }: any) => (
        <div>
            <label htmlFor={label}>{label}</label>
            <textarea id={label} value={value} onChange={(event) => onValueChange?.(event.target.value)} />
            {isInvalid && <span>{errorMessage}</span>}
        </div>
    ),
    Checkbox: ({ children, value }: any) => (
        <label>
            <input type='checkbox' value={value} readOnly />
            {children}
        </label>
    ),
    CheckboxGroup: ({ label, children, value, onValueChange, isInvalid, errorMessage }: any) => (
        <fieldset>
            <legend>{label}</legend>
            {React.Children.map(children, (child: any) => (
                <label key={child.props.value}>
                    <input
                        type='checkbox'
                        checked={(value ?? []).includes(child.props.value)}
                        onChange={(event) => {
                            const next = event.target.checked
                                ? [...(value ?? []), child.props.value]
                                : (value ?? []).filter((selected: string) => selected !== child.props.value);
                            onValueChange?.(next);
                        }}
                    />
                    {child.props.children}
                </label>
            ))}
            {isInvalid && <span>{errorMessage}</span>}
        </fieldset>
    )
}));

const ANSWER_LABELS = [
    'Explain your writing style and your approach to creating engaging content.',
    'What type of content have you written before, and what challenges have you encountered creating it?',
    'Why do you think you’d be a good addition to the VeteranDB Magazine?',
    'How do you hone your writing craft?',
    'When is the last time you’ve missed a deadline?',
    'What unique perspective do you feel you could bring to VeteranDB that is currently underrepresented?',
    'How much collaboration do you expect from editors and/or the VeteranDB management team regarding the creation of a particular project?'
];

function fillOutValidAnswers() {
    for (const label of ANSWER_LABELS) {
        fireEvent.change(screen.getByLabelText(label), { target: { value: `Answer for: ${label}` } });
    }
    fireEvent.click(screen.getByLabelText('Associated Press Stylebook (AP)'));
}

describe('MagazineRoleApplicationForm', () => {
    const onSuccess = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders every question, including all five style guide options', () => {
        render(<MagazineRoleApplicationForm roleID='role-columnist' onSuccess={onSuccess} />);

        for (const label of ANSWER_LABELS) {
            expect(screen.getByLabelText(label)).toBeTruthy();
        }
        expect(screen.getByLabelText('Associated Press Stylebook (AP)')).toBeTruthy();
        expect(screen.getByLabelText('Chicago Manual of Style (CMOS)')).toBeTruthy();
        expect(screen.getByLabelText('Modern Language Association (MLA)')).toBeTruthy();
        expect(screen.getByLabelText('American Psychological Association (APA)')).toBeTruthy();
        expect(screen.getByLabelText('None of the above')).toBeTruthy();
    });

    it('shows field errors and does not submit when the form is empty', async () => {
        render(<MagazineRoleApplicationForm roleID='role-columnist' onSuccess={onSuccess} />);

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'magazine-application-form' }));
        });

        expect(screen.getAllByText('Please answer this question.').length).toBeGreaterThan(0);
        expect(mockedAxios).not.toHaveBeenCalled();
    });

    it('selecting "None of the above" clears every other style guide selection', () => {
        render(<MagazineRoleApplicationForm roleID='role-columnist' onSuccess={onSuccess} />);

        fireEvent.click(screen.getByLabelText('Associated Press Stylebook (AP)'));
        fireEvent.click(screen.getByLabelText('Modern Language Association (MLA)'));
        fireEvent.click(screen.getByLabelText('None of the above'));

        expect((screen.getByLabelText('Associated Press Stylebook (AP)') as HTMLInputElement).checked).toBe(false);
        expect((screen.getByLabelText('Modern Language Association (MLA)') as HTMLInputElement).checked).toBe(false);
        expect((screen.getByLabelText('None of the above') as HTMLInputElement).checked).toBe(true);
    });

    it('selecting another style guide clears "None of the above"', () => {
        render(<MagazineRoleApplicationForm roleID='role-columnist' onSuccess={onSuccess} />);

        fireEvent.click(screen.getByLabelText('None of the above'));
        fireEvent.click(screen.getByLabelText('Chicago Manual of Style (CMOS)'));

        expect((screen.getByLabelText('None of the above') as HTMLInputElement).checked).toBe(false);
        expect((screen.getByLabelText('Chicago Manual of Style (CMOS)') as HTMLInputElement).checked).toBe(true);
    });

    it('submits the answers alongside the role id and calls onSuccess', async () => {
        mockedAxios.mockResolvedValue({ data: { data: { status: 'pending' } } });

        render(<MagazineRoleApplicationForm roleID='role-columnist' onSuccess={onSuccess} />);

        fillOutValidAnswers();

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'magazine-application-form' }));
        });

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/self`,
                withCredentials: true,
                data: expect.objectContaining({
                    roleID: 'role-columnist',
                    styleGuideProficiency: ['ap']
                })
            })
        );
        expect(onSuccess).toHaveBeenCalled();
    });

    it('shows an error message when the submission fails', async () => {
        mockedAxios.mockRejectedValue({
            response: { data: { message: 'Unable to process your application.' } }
        });

        render(<MagazineRoleApplicationForm roleID='role-columnist' onSuccess={onSuccess} />);

        fillOutValidAnswers();

        await act(async () => {
            fireEvent.submit(screen.getByRole('form', { name: 'magazine-application-form' }));
        });

        expect(screen.getByText('Unable to process your application.')).toBeTruthy();
        expect(onSuccess).not.toHaveBeenCalled();
    });
});
