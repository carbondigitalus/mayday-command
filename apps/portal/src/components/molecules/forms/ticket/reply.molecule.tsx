// NPM Modules
import { Alert, Button, Form, Switch } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import { platformRoles } from '@mayday-command/utils/constants/roles.constants';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import { ticketMessageSchema } from '@mayday-command/utils/schema/ticket.schema';

// Custom Modules
import AttachmentPicker from 'components/molecules/attachment-picker.molecule';
import MessageEditor from 'components/molecules/message-editor.molecule';
import { hasAnyRole } from 'utils/access/hasRole';
import AccountContext from 'utils/context/account.context';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';
import { focusFirstInvalidField } from 'utils/helpers/focus-invalid-field';

/** The ticket to reply to, and what to do once the reply is sent. */
interface ReplyProps {
    onSent: () => void;
    ticketID: string;
}

/** What has been typed and chosen, and the messages to show. */
interface ReplyState {
    body: string;
    errorMessage: string;
    fieldErrors: Record<string, string>;
    fileList: File[];
    isInternal: boolean;
    isSaving: boolean;
}

/** Adds a reply to a ticket, with attachments. Staff can make it an internal note that customers never see. Must
 * render inside the portal template, which provides the account. */
export default class TicketReplyForm extends React.Component<ReplyProps, ReplyState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: ReplyProps) {
        super(props);

        this.state = { body: '', errorMessage: '', fieldErrors: {}, fileList: [], isInternal: false, isSaving: false };
        this.handleSubmit = this.handleSubmit.bind(this);
    }

    private get isStaff(): boolean {
        return hasAnyRole(this.context, platformRoles);
    }

    private handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const { body, fileList, isInternal } = this.state;
        const result = ticketMessageSchema.safeParse({
            body,
            isInternal: this.isStaff && isInternal ? true : undefined
        });

        if (!result.success) {
            this.setState({ errorMessage: '', fieldErrors: flattenZodError(result.error) }, () =>
                focusFirstInvalidField(form)
            );
            return;
        }

        const data = new FormData();

        data.append('body', result.data.body);

        if (result.data.isInternal) {
            data.append('isInternal', 'true');
        }

        fileList.forEach((file) => data.append('files', file));
        void this.submitAPICall(data);
    }

    /** On success the reply box is emptied and the parent reloads the ticket. */
    private async submitAPICall(data: FormData) {
        this.setState({ errorMessage: '', fieldErrors: {}, isSaving: true });

        return await axios({
            data,
            headers: { 'Content-Type': 'multipart/form-data' },
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/ticket/message/${this.props.ticketID}`,
            withCredentials: true
        })
            .then(() => {
                this.setState({ body: '', fileList: [], isInternal: false, isSaving: false });
                this.props.onSent();
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isSaving: false });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { body, errorMessage, fieldErrors, fileList, isInternal, isSaving } = this.state;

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
                <Form aria-label='Reply to ticket' className='flex flex-col gap-4 w-full' onSubmit={this.handleSubmit}>
                    <MessageEditor
                        errorMessage={fieldErrors.body}
                        id='reply-body'
                        label='Reply'
                        onChange={(markdown) =>
                            this.setState((state) => ({
                                body: markdown,
                                fieldErrors: { ...state.fieldErrors, body: '' }
                            }))
                        }
                        placeholder='Write a reply.'
                        value={body}
                    />
                    <AttachmentPicker
                        fileList={fileList}
                        id='reply-files'
                        onFileListChange={(next) => this.setState({ fileList: next })}
                    />
                    {this.isStaff && (
                        <Switch isSelected={isInternal} onValueChange={(value) => this.setState({ isInternal: value })}>
                            Internal note: customers cannot see it
                        </Switch>
                    )}
                    <Button
                        className='bg-safetyYellow font-bold p-6 text-black text-lg uppercase'
                        isLoading={isSaving}
                        type='submit'
                    >
                        {isInternal ? 'Add Note' : 'Send Reply'}
                    </Button>
                </Form>
            </div>
        );
    }
}
