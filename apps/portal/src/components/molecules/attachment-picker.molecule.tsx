// NPM Modules
import { Button } from '@heroui/react';
import * as React from 'react';

// Shared Modules
import {
    attachmentContentTypes,
    attachmentMaxBytes,
    attachmentMaxCount
} from '@mayday-command/utils/constants/attachment.constants';

/** The files chosen so far, which the parent keeps, and what to do when they change. `id` ties the label to the
 * file input, so it must be unique on the page. */
interface PickerProps {
    fileList: File[];
    id: string;
    onFileListChange: (fileList: File[]) => void;
}

/** Why the last choice was partly refused, if it was, and whether files are being dragged over the box. */
interface PickerState {
    errorMessage: string;
    isDragging: boolean;
}

/** A box for ticket attachments: files are dropped on it, or chosen with its Browse button. Each choice adds to the files already picked, and one can be removed. A file
 * over the count, size or type limits is refused with a message, and the rest are kept. The API checks the same
 * limits again. */
export default class AttachmentPicker extends React.Component<PickerProps, PickerState> {
    /** The real file input, which is hidden from view and opened by the Browse button. */
    private inputRef = React.createRef<HTMLInputElement>();

    constructor(props: PickerProps) {
        super(props);

        this.state = { errorMessage: '', isDragging: false };
        this.handleChange = this.handleChange.bind(this);
        this.handleDragLeave = this.handleDragLeave.bind(this);
        this.handleDragOver = this.handleDragOver.bind(this);
        this.handleDrop = this.handleDrop.bind(this);
    }

    /** Adds `chosen` to the files already picked, refusing any that break a limit. */
    private addFiles(chosen: File[]) {
        const problems: string[] = [];
        const fileList = [...this.props.fileList];

        chosen.forEach((file) => {
            if (fileList.length >= attachmentMaxCount) {
                problems.push(`${file.name}: at most ${attachmentMaxCount} files can be attached.`);
            } else if (!attachmentContentTypes.includes(file.type)) {
                problems.push(`${file.name}: this type of file can't be attached.`);
            } else if (file.size > attachmentMaxBytes) {
                problems.push(`${file.name}: files can be up to ${attachmentMaxBytes / (1024 * 1024)} MB.`);
            } else {
                fileList.push(file);
            }
        });

        this.setState({ errorMessage: problems.join(' ') });
        this.props.onFileListChange(fileList);
    }

    private handleChange(event: React.ChangeEvent<HTMLInputElement>) {
        this.addFiles(Array.from(event.target.files ?? []));
        event.target.value = '';
    }

    private handleDragLeave() {
        this.setState({ isDragging: false });
    }

    private handleDragOver(event: React.DragEvent<HTMLDivElement>) {
        event.preventDefault();
        this.setState({ isDragging: true });
    }

    private handleDrop(event: React.DragEvent<HTMLDivElement>) {
        event.preventDefault();
        this.setState({ isDragging: false });
        this.addFiles(Array.from(event.dataTransfer.files));
    }

    private removeFile(index: number) {
        this.props.onFileListChange(this.props.fileList.filter((_file, position) => position !== index));
    }

    render() {
        const { fileList, id } = this.props;
        const { errorMessage, isDragging } = this.state;

        return (
            <div className='flex flex-col gap-2 w-full'>
                <label id={`${id}-label`} className='font-bold text-greenDarkest text-md' htmlFor={id}>
                    Attachments (optional)
                </label>
                <div
                    onDragLeave={this.handleDragLeave}
                    onDragOver={this.handleDragOver}
                    onDrop={this.handleDrop}
                    role='presentation'
                >
                    <div
                        aria-label='Drop files to attach'
                        className={`border-2 border-black border-dashed flex flex-col gap-2 items-center p-6 rounded-lg ${isDragging ? 'bg-safetyYellow/30' : 'bg-default-100'}`}
                        role='group'
                    >
                        <p className='font-bold text-black'>Drag and drop files here</p>
                        <p className='text-default-500 text-sm'>or</p>
                        <Button
                            className='bg-black font-bold text-white'
                            onPress={() => this.inputRef.current?.click()}
                            type='button'
                        >
                            Browse files
                        </Button>
                        <input
                            accept={attachmentContentTypes.join(',')}
                            aria-labelledby={`${id}-label`}
                            className='sr-only'
                            id={id}
                            multiple
                            onChange={this.handleChange}
                            ref={this.inputRef}
                            type='file'
                        />
                    </div>
                </div>
                <p className='text-sm text-default-500'>
                    Up to {attachmentMaxCount} files of {attachmentMaxBytes / (1024 * 1024)} MB each: PNG, JPEG, PDF,
                    text, JSON or Word.
                </p>
                {errorMessage && (
                    <p className='text-danger text-sm' role='alert'>
                        {errorMessage}
                    </p>
                )}
                <ul>
                    {fileList.map((file, index) => (
                        <li className='flex items-center gap-2' key={`${file.name}-${index}`}>
                            <span>{file.name}</span>
                            <Button
                                aria-label={`Remove ${file.name}`}
                                onPress={() => this.removeFile(index)}
                                size='sm'
                                variant='light'
                            >
                                Remove
                            </Button>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
}
