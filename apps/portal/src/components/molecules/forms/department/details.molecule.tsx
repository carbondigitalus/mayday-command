// NPM Modules
import { Alert, Button, Form, Input, Switch } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import DepartmentDTO from '@mayday-command/utils/dtos/Department.dto';
import { DepartmentUpdate, departmentUpdateSchema } from '@mayday-command/utils/schema/DepartmentUpdate.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';

// Custom Modules
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

/** The department being edited. */
interface FormProps {
    department: DepartmentDTO;
    /** Called with the department once the API has saved it. */
    onSaved: (department: DepartmentDTO) => void;
}

/** The field values, the messages to show, and where a save has got to. */
interface FormState {
    code: string;
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isActive: boolean;
    isConfirming: boolean;
    isSaved: boolean;
    isSaving: boolean;
    name: string;
}

const inputClassNames = { inputWrapper: ['pl-6! py-6!'], label: 'font-bold text-greenDarkest! text-md' };

/** Edits a department's name, code and active state, confirming first when it would be deactivated. */
export default class DepartmentDetailsForm extends React.Component<FormProps, FormState> {
    constructor(props: FormProps) {
        super(props);

        this.state = {
            code: props.department.code ?? '',
            errorMessage: '',
            fieldErrors: {},
            isActive: !!props.department.isActive,
            isConfirming: false,
            isSaved: false,
            isSaving: false,
            name: props.department.name ?? ''
        };
        this.handleCancelClick = this.handleCancelClick.bind(this);
        this.handleConfirmClick = this.handleConfirmClick.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    private handleCancelClick() {
        this.setState({ isActive: true, isConfirming: false });
    }

    private handleConfirmClick() {
        const data = this.validate();

        if (data) {
            this.submitAPICall(data);
        }
    }

    private handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const data = this.validate(form);
        if (!data) {
            return;
        }

        if (this.props.department.isActive && !data.isActive) {
            this.setState({ isConfirming: true, isSaved: false });
            return;
        }

        this.submitAPICall(data);
    }

    /** A 409 means the code is taken, so it's reported on that field. */
    private async submitAPICall(data: DepartmentUpdate) {
        this.setState({ errorMessage: '', isSaved: false, isSaving: true });

        return await axios({
            data,
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department/${this.props.department.id}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ ...data, isConfirming: false, isSaved: true, isSaving: false });
                this.props.onSaved(res.data.data);
            })
            .catch((error) => {
                const isDuplicate = error.response?.status === 409;

                this.setState({
                    errorMessage: isDuplicate ? '' : getAPIErrorMessage(error),
                    fieldErrors: isDuplicate ? { code: 'That code is already in use.' } : {},
                    isConfirming: false,
                    isSaving: false
                });
                console.log('Error Received:\n', error);
            });
    }

    /** The values to send, or null after showing what is missing. Given the `form`, focus moves to the first field
     * that is missing. */
    private validate(form?: HTMLFormElement): DepartmentUpdate | null {
        const { code, isActive, name } = this.state;
        const result = departmentUpdateSchema.safeParse({ code, isActive, name });

        this.setState({ fieldErrors: result.success ? {} : flattenZodError(result.error) }, () => {
            if (!result.success && form) {
                focusFirstInvalidField(form);
            }
        });

        return result.success ? result.data : null;
    }

    render() {
        const { code, errorMessage, fieldErrors, isActive, isConfirming, isSaved, isSaving, name } = this.state;

        return (
            <div>
                {errorMessage && (
                    <Alert
                        aria-live='assertive'
                        className='mb-4'
                        color='danger'
                        description={errorMessage}
                        role='alert'
                        title='Error Received'
                        variant='faded'
                    />
                )}
                <Form aria-label='Edit department' className='flex flex-col gap-6 w-full' onSubmit={this.handleSubmit}>
                    <Input
                        classNames={inputClassNames}
                        {...fieldErrorProps(fieldErrors, 'name')}
                        isRequired
                        label='Name'
                        labelPlacement='outside'
                        name='name'
                        onValueChange={(value) =>
                            this.setState({ fieldErrors: { ...fieldErrors, name: '' }, isSaved: false, name: value })
                        }
                        type='text'
                        value={name}
                    />
                    <Input
                        classNames={inputClassNames}
                        description='Changing it affects anything that uses the old code, such as email subject triggers.'
                        {...fieldErrorProps(fieldErrors, 'code')}
                        isRequired
                        label='Code'
                        labelPlacement='outside'
                        name='code'
                        onValueChange={(value) =>
                            this.setState({ code: value, fieldErrors: { ...fieldErrors, code: '' }, isSaved: false })
                        }
                        type='text'
                        value={code}
                    />
                    <Switch
                        isDisabled={isConfirming}
                        isSelected={isActive}
                        onValueChange={(value) => this.setState({ isActive: value, isSaved: false })}
                    >
                        Active
                    </Switch>

                    {isConfirming ? (
                        <div className='bg-red-50 border border-red-200 p-4 rounded-lg w-full'>
                            <p className='mb-4 text-red-700'>
                                Deactivating this department returns its active tickets to the unassigned queue.
                            </p>
                            <div className='flex gap-4'>
                                <Button
                                    className='bg-red-600 font-bold text-white uppercase'
                                    isLoading={isSaving}
                                    onPress={this.handleConfirmClick}
                                >
                                    Yes, Deactivate
                                </Button>
                                <Button
                                    className='font-bold uppercase'
                                    isDisabled={isSaving}
                                    onPress={this.handleCancelClick}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Button
                            className='bg-safetyYellow font-bold p-6 text-black text-lg uppercase w-full lg:w-1/2'
                            isLoading={isSaving}
                            type='submit'
                        >
                            Save Changes
                        </Button>
                    )}

                    {isSaved && (
                        <p className='font-bold text-success-700' role='status'>
                            Department saved.
                        </p>
                    )}
                </Form>
            </div>
        );
    }
}
