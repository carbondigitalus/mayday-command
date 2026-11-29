// NPM Modules
import { Alert, Button, Form, Input, Select, SelectItem } from '@heroui/react';
import { accountVerificationSchema } from '@mayday-command/utils/schema/AccountVerification.schema';
import { flattenZodError } from '@mayday-command/utils/schema/shared/ZodErrorFormatter';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';
import VerificationProvider from '@mayday-command/utils/enums/VerificationProvider.enum';
import VerificationStatus from '@mayday-command/utils/enums/VerificationStatus.enum';
import VerificationType from '@mayday-command/utils/enums/VerificationType.enum';
import VerificationRecord from '@mayday-command/utils/interfaces/VerificationRecord.interface';

interface PageProps {
    accountID: string;
    type: VerificationType;
    record?: VerificationRecord;
    onUpdated: (account: AccountDTO) => void;
}

interface PageState {
    errorMessage: string;
    fieldErrors: Record<string, string>;
    isError: boolean;
    isSubmitting: boolean;
}

const statusOptions = Object.values(VerificationStatus);
const providerOptions = Object.values(VerificationProvider);

/** Staff-only form for setting one verification kind (`veteran` or
 * `dependent`) on an account — the only write path onto `Account.verifications`
 * outside the original one-off backfill. Captures the full record
 * (status/provider/verifiedOn), not just an approve/reject toggle. */
export default class AccountVerificationForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            errorMessage: '',
            fieldErrors: {},
            isError: false,
            isSubmitting: false
        };
    }

    private async submitForm(data: { status: string; provider: string; verifiedOn?: string }) {
        this.setState({ isSubmitting: true, isError: false });

        return await axios({
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/account/admin/${this.props.accountID}/verification`,
            data: {
                type: this.props.type,
                status: data.status,
                provider: data.provider,
                verifiedOn: data.verifiedOn ? new Date(data.verifiedOn) : undefined
            },
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isSubmitting: false });
                this.props.onUpdated(res.data.data);
            })
            .catch((error) => {
                this.setState({
                    isError: true,
                    errorMessage: error.response?.data?.message ?? 'Unable to update verification.',
                    isSubmitting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { type, record } = this.props;
        const label = type === VerificationType.Veteran ? 'Veteran' : 'Dependent';
        const verifiedOnValue =
            record?.verifiedOn && new Date(record.verifiedOn).toString() !== 'Invalid Date'
                ? new Date(record.verifiedOn).toISOString().slice(0, 10)
                : '';

        return (
            <div className='bg-gray-50 border border-gray-200 rounded-lg p-4'>
                <h4 className='font-bold text-greenDarkest mb-3'>{label} Verification</h4>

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

                <Form
                    className='flex flex-col gap-4'
                    onSubmit={(event) => {
                        event.preventDefault();
                        const rawFormData = new FormData(event.currentTarget);
                        const result = accountVerificationSchema.safeParse({
                            status: String(rawFormData.get('status') ?? ''),
                            provider: String(rawFormData.get('provider') ?? ''),
                            verifiedOn: String(rawFormData.get('verifiedOn') ?? '')
                        });

                        if (!result.success) {
                            this.setState({ fieldErrors: flattenZodError(result.error) });
                            return;
                        }

                        this.setState({ fieldErrors: {} });
                        this.submitForm(result.data);
                    }}
                >
                    <Select
                        isRequired
                        defaultSelectedKeys={record?.status ? [record.status] : undefined}
                        errorMessage={this.state.fieldErrors.status}
                        isInvalid={Boolean(this.state.fieldErrors.status)}
                        label='Status'
                        labelPlacement='outside'
                        name='status'
                        placeholder='Select a status'
                    >
                        {statusOptions.map((status) => (
                            <SelectItem key={status}>{status}</SelectItem>
                        ))}
                    </Select>
                    <Select
                        isRequired
                        defaultSelectedKeys={[record?.provider ?? VerificationProvider.Manual]}
                        errorMessage={this.state.fieldErrors.provider}
                        isInvalid={Boolean(this.state.fieldErrors.provider)}
                        label='Provider'
                        labelPlacement='outside'
                        name='provider'
                        placeholder='Select a provider'
                    >
                        {providerOptions.map((provider) => (
                            <SelectItem key={provider}>{provider}</SelectItem>
                        ))}
                    </Select>
                    <Input
                        defaultValue={verifiedOnValue}
                        errorMessage={this.state.fieldErrors.verifiedOn}
                        isInvalid={Boolean(this.state.fieldErrors.verifiedOn)}
                        label='Verified On'
                        labelPlacement='outside'
                        name='verifiedOn'
                        type='date'
                    />
                    <Button
                        className='bg-greenDarkest font-bold text-sandLight uppercase w-1/3'
                        isLoading={this.state.isSubmitting}
                        type='submit'
                    >
                        Save
                    </Button>
                </Form>
            </div>
        );
    }
}
