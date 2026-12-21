// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import { TeamCreate, teamCreateSchema } from '@mayday-command/utils/schema/TeamCreate.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';

// Custom Modules
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

/** The messages to show, and whether a create request is in flight. */
interface FormState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isSaving: boolean;
}

const inputClassNames = { inputWrapper: ['pl-6! py-6!'], label: 'font-bold text-black! text-md' };

/** Creates a team, then returns to the team list. */
export default class TeamCreateForm extends React.Component<Record<string, never>, FormState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = { errorMessage: '', fieldErrors: {}, isSaving: false };
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    /** Drops one field's message once its value changes. */
    private clearFieldError(field: keyof TeamCreate) {
        this.setState((state) => ({ fieldErrors: { ...state.fieldErrors, [field]: '' } }));
    }

    private handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const formData = new FormData(form);
        const result = teamCreateSchema.safeParse({
            code: String(formData.get('code') ?? ''),
            name: String(formData.get('name') ?? '')
        });

        if (!result.success) {
            this.setState({ errorMessage: '', fieldErrors: flattenZodError(result.error) }, () =>
                focusFirstInvalidField(form)
            );
            return;
        }

        void this.submitAPICall(result.data);
    }

    /** A 409 means the code is taken, so it's reported on that field. */
    private async submitAPICall(data: TeamCreate) {
        this.setState({ errorMessage: '', fieldErrors: {}, isSaving: true });

        return await axios({
            data,
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/team`,
            withCredentials: true
        })
            .then(() => Router.push('/admin/teams'))
            .catch((error) => {
                const isDuplicate = error.response?.status === 409;

                this.setState({
                    errorMessage: isDuplicate ? '' : getAPIErrorMessage(error),
                    fieldErrors: isDuplicate ? { code: 'That code is already in use.' } : {},
                    isSaving: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, fieldErrors, isSaving } = this.state;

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
                <Form aria-label='Create team' className='flex flex-col gap-6 w-full' onSubmit={this.handleSubmit}>
                    <Input
                        classNames={inputClassNames}
                        {...fieldErrorProps(fieldErrors, 'name')}
                        isRequired
                        label='Name'
                        labelPlacement='outside'
                        name='name'
                        onValueChange={() => this.clearFieldError('name')}
                        placeholder='Ex. IT Support'
                        type='text'
                    />
                    <Input
                        classNames={inputClassNames}
                        description='Lowercase letters, numbers and hyphens. It must be unique.'
                        {...fieldErrorProps(fieldErrors, 'code')}
                        isRequired
                        label='Code'
                        labelPlacement='outside'
                        name='code'
                        onValueChange={() => this.clearFieldError('code')}
                        placeholder='Ex. it-support'
                        type='text'
                    />
                    <Button
                        className='bg-safetyYellow font-bold p-6 text-black text-lg uppercase w-full lg:w-1/2'
                        isLoading={isSaving}
                        type='submit'
                    >
                        Create Team
                    </Button>
                </Form>
            </div>
        );
    }
}
