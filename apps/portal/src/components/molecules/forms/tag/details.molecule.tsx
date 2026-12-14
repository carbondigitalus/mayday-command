// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Shared Modules
import TagDTO from '@mayday-command/utils/dtos/Tag.dto';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import { tagSchema } from '@mayday-command/utils/schema/tag.schema';

// Custom Modules
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { fieldErrorProps } from 'utils/helpers/field-error';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

/** The tag being edited. */
interface FormProps {
    /** Called with the tag once the API has saved it. */
    onSaved: (tag: TagDTO) => void;
    tag: TagDTO;
}

/** The field values, the messages to show, and where a save or delete has got to. */
interface FormState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isConfirmingDelete: boolean;
    isDeleting: boolean;
    isSaved: boolean;
    isSaving: boolean;
    label: string;
    slug: string;
}

const inputClassNames = { inputWrapper: ['pl-6! py-6!'], label: 'font-bold text-greenDarkest! text-md' };

/** "1 ticket" or "4 tickets". */
function ticketText(count: number): string {
    return `${count} ${count === 1 ? 'ticket' : 'tickets'}`;
}

/** Edits a tag's label and slug, or deletes it after confirming. Changing the label never changes the slug. */
export default class TagDetailsForm extends React.Component<FormProps, FormState> {
    constructor(props: FormProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isConfirmingDelete: false,
            isDeleting: false,
            isSaved: false,
            isSaving: false,
            label: props.tag.label ?? '',
            slug: props.tag.slug ?? ''
        };
        this.handleDeleteClick = this.handleDeleteClick.bind(this);
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    private get tagURL(): string {
        return `${process.env.NEXT_PUBLIC_API_URL}/tag/${this.props.tag.id}`;
    }

    private async handleDeleteClick() {
        this.setState({ errorMessage: '', isDeleting: true });

        return await axios({ method: 'delete', url: this.tagURL, withCredentials: true })
            .then(() => Router.push('/admin/tags'))
            .catch((error) => {
                this.setState({
                    errorMessage: getAPIErrorMessage(error),
                    isConfirmingDelete: false,
                    isDeleting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    /** Saves both fields. A 409 means the slug is taken, so it's reported on that field. */
    private async handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const result = tagSchema.safeParse({ label: this.state.label, slug: this.state.slug });

        if (!result.success) {
            this.setState({ errorMessage: '', fieldErrors: flattenZodError(result.error), isSaved: false }, () =>
                focusFirstInvalidField(form)
            );
            return;
        }

        this.setState({ errorMessage: '', fieldErrors: {}, isSaved: false, isSaving: true });

        return await axios({ data: result.data, method: 'patch', url: this.tagURL, withCredentials: true })
            .then((res) => {
                this.setState({ ...result.data, isSaved: true, isSaving: false });
                this.props.onSaved(res.data.data);
            })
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
        const { errorMessage, fieldErrors, isConfirmingDelete, isDeleting, isSaved, isSaving, label, slug } =
            this.state;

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
                <Form aria-label='Edit tag' className='flex flex-col gap-6 w-full' onSubmit={this.handleSubmit}>
                    <Input
                        classNames={inputClassNames}
                        {...fieldErrorProps(fieldErrors, 'label')}
                        isRequired
                        label='Label'
                        labelPlacement='outside'
                        name='label'
                        onValueChange={(value) =>
                            this.setState({ fieldErrors: { ...fieldErrors, label: '' }, isSaved: false, label: value })
                        }
                        type='text'
                        value={label}
                    />
                    <Input
                        classNames={inputClassNames}
                        description='Ticket history keeps the old slug if you change it.'
                        {...fieldErrorProps(fieldErrors, 'slug')}
                        isRequired
                        label='Slug'
                        labelPlacement='outside'
                        name='slug'
                        onValueChange={(value) =>
                            this.setState({ fieldErrors: { ...fieldErrors, slug: '' }, isSaved: false, slug: value })
                        }
                        type='text'
                        value={slug}
                    />
                    <Button
                        className='bg-safetyYellow font-bold p-6 text-black text-lg uppercase w-full lg:w-1/2'
                        isLoading={isSaving}
                        type='submit'
                    >
                        Save Changes
                    </Button>
                    {isSaved && (
                        <p className='font-bold text-success-700' role='status'>
                            Tag saved.
                        </p>
                    )}
                </Form>

                <div className='border-t mt-10 pt-6'>
                    {isConfirmingDelete ? (
                        <div className='bg-red-50 border border-red-200 p-4 rounded-lg'>
                            <p className='mb-4 text-red-700'>
                                This removes the tag from {ticketText(this.props.tag.ticketCount ?? 0)} and can&apos;t
                                be undone.
                            </p>
                            <div className='flex gap-4'>
                                <Button
                                    className='bg-red-600 font-bold text-white uppercase'
                                    isLoading={isDeleting}
                                    onPress={this.handleDeleteClick}
                                >
                                    Yes, Delete
                                </Button>
                                <Button
                                    className='font-bold uppercase'
                                    isDisabled={isDeleting}
                                    onPress={() => this.setState({ isConfirmingDelete: false })}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <Button
                            className='bg-red-600 font-bold text-white uppercase'
                            onPress={() => this.setState({ isConfirmingDelete: true })}
                        >
                            Delete Tag
                        </Button>
                    )}
                </div>
            </div>
        );
    }
}
