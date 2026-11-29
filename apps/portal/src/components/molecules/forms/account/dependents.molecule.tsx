// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import { accountDependentsSchema } from '@mayday-command/utils/schema/AccountDependents.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountContext from 'utils/context/account.context';
import AccountType from '@mayday-command/utils/enums/AccountType.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    isSubmitting: boolean;
    isSuccess: boolean;
    successMessage: string;
}

/** Lets a verified Veteran invite a Dependent by email — the invite
 * auto-verifies the resulting account, so sending one is gated on the
 * inviting account already being a verified Veteran itself (also enforced
 * server-side in DependentInviteService.create). */
export default class AccountDependentsForm extends React.Component<Record<string, never>, PageState> {
    static contextType = AccountContext;
    declare context: React.ContextType<typeof AccountContext>;

    constructor(props: Record<string, never>) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            isSubmitting: false,
            isSuccess: false,
            successMessage: ''
        };
    }

    private async submitForm(data: { invitedFirstName: string; invitedEmail: string }) {
        this.setState({ isSubmitting: true, isError: false, isSuccess: false });

        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/dependent-invite`,
            data,
            withCredentials: true
        })
            .then(() => {
                this.setState({
                    isSubmitting: false,
                    isSuccess: true,
                    successMessage: `Invitation sent to ${data.invitedEmail}.`
                });
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to send invitation.',
                    isSubmitting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const isVerifiedVeteran =
            this.context?.accountType === AccountType.Veteran &&
            this.context?.verifications?.veteran?.status === VerificationStatus.Verified;

        if (!isVerifiedVeteran) {
            return <p>Only verified Veteran accounts can invite a Dependent.</p>;
        }

        return (
            <div>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.errorMessage}
                        role='alert'
                        aria-live='assertive'
                        className='mb-4'
                    />
                )}
                {this.state.isSuccess && (
                    <Alert
                        color='success'
                        variant='faded'
                        title='Invitation Sent'
                        description={this.state.successMessage}
                        role='alert'
                        aria-live='assertive'
                        className='mb-4'
                    />
                )}
                <Form
                    className='w-full flex flex-col gap-6'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        const result = accountDependentsSchema.safeParse({
                            invitedFirstName: String(rawFormData.get('invitedFirstName') ?? ''),
                            invitedEmail: String(rawFormData.get('invitedEmail') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) });
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        this.submitForm(result.data);
                    }}
                >
                    <Input
                        isRequired
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        errorMessage={this.state.fieldErrors.invitedFirstName}
                        isInvalid={Boolean(this.state.fieldErrors.invitedFirstName)}
                        label='Dependent First Name'
                        labelPlacement='outside'
                        name='invitedFirstName'
                        placeholder="Enter your dependent's first name"
                        type='text'
                    />
                    <Input
                        isRequired
                        classNames={{
                            label: 'font-bold text-greenDarkest! text-md',
                            inputWrapper: ['pl-6! py-6!']
                        }}
                        errorMessage={this.state.fieldErrors.invitedEmail}
                        isInvalid={Boolean(this.state.fieldErrors.invitedEmail)}
                        label='Dependent Email'
                        labelPlacement='outside'
                        name='invitedEmail'
                        placeholder="Enter your dependent's email"
                        type='email'
                    />
                    <Button
                        className='bg-greenDarkest font-bold mt-2 p-6 text-sandLight text-lg uppercase w-1/2'
                        isLoading={this.state.isSubmitting}
                        type='submit'
                    >
                        Send Invite
                    </Button>
                </Form>
            </div>
        );
    }
}
