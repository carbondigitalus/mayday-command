// NPM Modules
import { Alert, Button, Form } from '@heroui/react';
import axios from 'axios';
import Router from 'next/router';
import * as React from 'react';

// Custom Modules
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

interface PageProps {
    onFormResponseReceived: any;
    onFormSubmit: any;
    organization: OrganizationDTO;
}

interface PageState {
    isError: boolean;
    message: string;
    isConfirming: boolean;
    isSubmitting: boolean;
}

export default class OrganizationDeleteForm extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = {
            isError: false,
            message: '',
            isConfirming: false,
            isSubmitting: false
        };

        this.handleDeleteClick = this.handleDeleteClick.bind(this);
        this.handleConfirmDelete = this.handleConfirmDelete.bind(this);
        this.handleCancelDelete = this.handleCancelDelete.bind(this);
    }

    private async updateAPICall() {
        console.log('Begin delete.');
        return await axios({
            method: 'delete',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization/${this.props.organization.id}`,
            withCredentials: true
        })
            .then((res) => {
                console.log('delete success\n', res.statusText);
                window.setTimeout(() => {
                    void Router.push('/organization');
                }, 1000);
            })
            .catch((error: Error) => {
                this.props.onFormResponseReceived?.(true);
                this.setState({
                    isError: true,
                    message: error.message,
                    isSubmitting: false
                });
                console.log('Error Received:\n', error);
            });
    }

    private handleDeleteClick() {
        this.setState({ isConfirming: true });
    }

    private async handleConfirmDelete() {
        this.props.onFormSubmit?.(true);

        this.setState({ isSubmitting: true });
        return await this.updateAPICall();
    }

    private handleCancelDelete() {
        this.setState({ isConfirming: false });
    }

    render() {
        return (
            <div className='lg:w-4/5 w-full'>
                {this.state.isError && (
                    <Alert
                        color='danger'
                        variant='faded'
                        title='Error Received'
                        description={this.state.message}
                        role='alert'
                        aria-live='assertive'
                        className='mb-4'
                    />
                )}

                <Form
                    className='w-full flex flex-col gap-0'
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!this.state.isConfirming) {
                            this.handleDeleteClick();
                        }
                    }}
                >
                    {!this.state.isConfirming ? (
                        <Button
                            className='bg-red-600 hover:bg-red-700 font-bold p-6 text-white text-lg uppercase w-full'
                            type='submit'
                            isDisabled={this.state.isSubmitting}
                        >
                            Delete Organization
                        </Button>
                    ) : (
                        <div className='space-y-4'>
                            <div className='bg-red-50 border border-red-200 rounded-lg p-4'>
                                <h3 className='font-bold text-red-800 text-lg mb-2'>Confirm Deletion</h3>
                                <p className='text-red-700 mb-4'>
                                    Are you sure you want to delete this organization? This action cannot be undone.
                                </p>
                                <p className='text-red-700 text-sm font-medium'>
                                    Organization: {this.props.organization.name}
                                </p>
                            </div>

                            <div className='flex gap-4'>
                                <Button
                                    className='bg-red-600 hover:bg-red-700 font-bold p-6 text-white text-lg uppercase flex-1'
                                    isLoading={this.state.isSubmitting}
                                    onPress={this.handleConfirmDelete}
                                >
                                    {this.state.isSubmitting ? 'Processing...' : 'Yes, Delete Organization'}
                                </Button>

                                <Button
                                    className='bg-gray-500 hover:bg-gray-600 font-bold p-6 text-white text-lg uppercase flex-1'
                                    isDisabled={this.state.isSubmitting}
                                    onPress={this.handleCancelDelete}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </div>
                    )}
                </Form>
            </div>
        );
    }
}
