// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import { TicketTagForm, ticketTagSchema } from '@mayday-command/utils/schema/ticket-tag.schema';

// Custom Modules
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';
import { slugify } from 'utils/helpers/slugify';

/** The field values, the messages to show, and whether a create request is in flight. */
interface FormState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isSaving: boolean;
    /** Whether the user has typed in the slug, which stops it following the label. */
    isSlugEdited: boolean;
    label: string;
    slug: string;
}

const inputClassNames = { inputWrapper: ['pl-6! py-6!'], label: 'font-bold text-black! text-md' };

/** Creates a ticket tag, suggesting its slug from the label, then returns to the ticket tag list. */
export default class TicketTagCreateForm extends React.Component<Record<string, never>, FormState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = { errorMessage: '', fieldErrors: {}, isSaving: false, isSlugEdited: false, label: '', slug: '' };
        this.handleLabelChange = this.handleLabelChange.bind(this);
        this.handleSlugChange = this.handleSlugChange.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    private handleLabelChange(label: string) {
        this.setState((state) => ({
            fieldErrors: { ...state.fieldErrors, label: '', slug: state.isSlugEdited ? state.fieldErrors.slug : '' },
            label,
            slug: state.isSlugEdited ? state.slug : slugify(label)
        }));
    }

    private handleSlugChange(slug: string) {
        this.setState((state) => ({ fieldErrors: { ...state.fieldErrors, slug: '' }, isSlugEdited: true, slug }));
    }

    private handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const result = ticketTagSchema.safeParse({ label: this.state.label, slug: this.state.slug });

        if (!result.success) {
            this.setState({ errorMessage: '', fieldErrors: flattenZodError(result.error) }, () =>
                focusFirstInvalidField(form)
            );
            return;
        }

        void this.submitAPICall(result.data);
    }

    /** A 409 means the slug is taken, so it's reported on that field. */
    private async submitAPICall(data: TicketTagForm) {
        this.setState({ errorMessage: '', fieldErrors: {}, isSaving: true });

        return await axios({
            data,
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket-tag`,
            withCredentials: true
        })
            .then(() => Router.push('/admin/ticket-tags'))
            .catch((error) => {
                const isDuplicate = error.response?.status === 409;

                this.setState({
                    errorMessage: isDuplicate ? '' : getAPIErrorMessage(error),
                    fieldErrors: isDuplicate ? { slug: 'That slug is already in use.' } : {},
                    isSaving: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, fieldErrors, isSaving, label, slug } = this.state;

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
                <Form
                    aria-label='Create ticket tag'
                    className='flex flex-col gap-6 w-full'
                    onSubmit={this.handleSubmit}
                >
                    <Input
                        classNames={inputClassNames}
                        {...fieldErrorProps(fieldErrors, 'label')}
                        isRequired
                        label='Label'
                        labelPlacement='outside'
                        name='label'
                        onValueChange={this.handleLabelChange}
                        placeholder='Ex. Pending Triage'
                        type='text'
                        value={label}
                    />
                    <Input
                        classNames={inputClassNames}
                        description='Lowercase letters, numbers and hyphens. It must be unique.'
                        {...fieldErrorProps(fieldErrors, 'slug')}
                        isRequired
                        label='Slug'
                        labelPlacement='outside'
                        name='slug'
                        onValueChange={this.handleSlugChange}
                        placeholder='Ex. pending-triage'
                        type='text'
                        value={slug}
                    />
                    <Button
                        className='bg-safetyYellow font-bold p-6 text-black text-lg uppercase w-full lg:w-1/2'
                        isLoading={isSaving}
                        type='submit'
                    >
                        Create Ticket Tag
                    </Button>
                </Form>
            </div>
        );
    }
}
