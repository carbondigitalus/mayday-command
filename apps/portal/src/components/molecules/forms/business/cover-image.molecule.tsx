// NPM Modules
import { Alert, Button, Form, Input } from '@heroui/react';
import axios from 'axios';
import FileImportIcon from 'components/atoms/FileImportIcon';
import * as React from 'react';

// Custom Modules

import BusinessDTO from '@mayday-command/utils/dtos/Business.dto';

interface PageProps {
    business: BusinessDTO;
    onFormResponseReceived: any;
    onFormSubmit: any;
}

interface PageState {
    selectedFile: File | null;
    fileName: string;
    isError: boolean;
    message: string;
}

export default class BusinessCoverImageForm extends React.Component<PageProps, PageState> {
    private fileInputRef: React.RefObject<HTMLInputElement>;

    constructor(props: PageProps) {
        super(props);

        this.state = {
            selectedFile: null,
            fileName: '',
            isError: false,
            message: ''
        };

        this.fileInputRef = React.createRef();
        this.openFileUploadDialogue = this.openFileUploadDialogue.bind(this);
        this.handleFileSelect = this.handleFileSelect.bind(this);
    }

    private openFileUploadDialogue() {
        console.log('openFileUploadDialogue begins');
        if (this.fileInputRef.current) {
            this.fileInputRef.current.click();
        }
    }

    private handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
        console.log('handleFileSelect begins');
        const file = event.target.files?.[0];
        if (file) {
            this.setState({
                selectedFile: file,
                fileName: file.name
            });
        }
    }

    private async updateAPICall(file: FormData) {
        console.log('Begin update.');
        return await axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_API_URL}/business/upload/cover/${this.props.business.id}/`,
            data: file,
            withCredentials: true,
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
            .then((res) => {
                console.log('Update Success\n', res.statusText);
                window.setTimeout(() => {
                    location.reload();
                }, 1000);
            })
            .catch((error) => {
                this.props.onFormResponseReceived?.(true);
                this.setState({ isError: true, message: error.message });
                console.log('Error Received:\n', error);
            });
    }

    private async submitForm() {
        // add loading spinner here
        this.props.onFormSubmit?.(true);

        if (!this.state.selectedFile) {
            this.setState({
                isError: true,
                message: 'Please select a file to upload.'
            });
            return;
        }

        const form = new FormData();
        form.append('file', this.state.selectedFile);
        return await this.updateAPICall(form);
    }

    render() {
        return (
            <div className='w-4/5'>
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
                        this.submitForm();
                    }}
                >
                    <div className='relative'>
                        <Input
                            classNames={{
                                label: 'font-bold text-greenDarkest! text-md',
                                inputWrapper: ['py-6! cursor-pointer'],
                                input: ['cursor-pointer']
                            }}
                            endContent={<FileImportIcon className='fill-greenDarkest cursor-pointer' size={40} />}
                            label='New Cover Image'
                            labelPlacement='outside'
                            placeholder='Click to select an image file'
                            readOnly
                            value={this.state.fileName}
                            onClick={this.openFileUploadDialogue}
                        />

                        <input
                            ref={this.fileInputRef}
                            accept='image/*'
                            className='hidden'
                            type='file'
                            onChange={this.handleFileSelect}
                        />
                    </div>

                    <Button
                        className='bg-greenDarkest font-bold mt-6 p-6 text-sandLight text-lg uppercase w-full'
                        type='submit'
                        isDisabled={!this.state.selectedFile}
                    >
                        Update Business
                    </Button>
                </Form>
            </div>
        );
    }
}
