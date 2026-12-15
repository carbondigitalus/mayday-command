// NPM Modules
import { Button, Switch, Textarea } from '@heroui/react';
import { Markdown } from '@tiptap/markdown';
import { Editor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import * as React from 'react';

/** The Markdown being edited, which the parent keeps, and what to do when it changes. `id` goes on the editing area,
 * so it must be unique on the page. */
interface EditorProps {
    errorMessage?: string;
    id: string;
    label: string;
    onChange: (markdown: string) => void;
    /** Shown in the Markdown box, which is empty when there is nothing yet. */
    placeholder?: string;
    value: string;
}

/** Whether the raw Markdown is showing in place of the formatted view, and a counter that redraws the toolbar when the
 * editor's selection or formatting changes. */
interface EditorState {
    isMarkdown: boolean;
    revision: number;
}

/** A message box with a formatting toolbar, which saves Markdown. A switch shows the raw Markdown to edit instead. Both
 * views edit the one string, so nothing is lost when switching. A change to `value` that did not come from the editor,
 * such as emptying it after a message is sent, replaces what it shows. */
export default class MessageEditor extends React.Component<EditorProps, EditorState> {
    private editor: Editor | null = null;
    /** The last Markdown the editor and the parent agreed on, to tell a change made elsewhere from an echo of its own. */
    private lastMarkdown: string;

    constructor(props: EditorProps) {
        super(props);

        this.lastMarkdown = props.value;
        this.state = { isMarkdown: false, revision: 0 };
    }

    /** The editor is made after mounting, as it needs the browser. */
    componentDidMount(): void {
        this.editor = new Editor({
            content: this.props.value,
            contentType: 'markdown',
            editorProps: { attributes: this.editorAttributes() },
            extensions: [
                StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false } }),
                Markdown
            ],
            onTransaction: () => this.setState((state) => ({ revision: state.revision + 1 })),
            onUpdate: ({ editor }) => {
                this.lastMarkdown = editor.getMarkdown();
                this.props.onChange(this.lastMarkdown);
            }
        });
        this.setState((state) => ({ revision: state.revision + 1 }));
    }

    componentDidUpdate(previous: EditorProps): void {
        if (this.editor && Boolean(previous.errorMessage) !== Boolean(this.props.errorMessage)) {
            this.editor.setOptions({ editorProps: { attributes: this.editorAttributes() } });
        }

        if (this.editor && this.props.value !== this.lastMarkdown) {
            /** Not reported back, or the editor's tidier spelling of the Markdown would replace what the person is typing
             * in the Markdown box. */
            this.lastMarkdown = this.props.value;
            this.editor.commands.setContent(this.props.value, { contentType: 'markdown', emitUpdate: false });
        }
    }

    componentWillUnmount(): void {
        this.editor?.destroy();
    }

    /** The attributes of the editing area. It is marked invalid and described by the message while there is one, so a
     * screen reader reads it, and focus can be sent here. */
    private editorAttributes(): Record<string, string> {
        const { errorMessage, id, label } = this.props;
        const attributes: Record<string, string> = {
            'aria-label': label,
            'aria-multiline': 'true',
            id,
            'role': 'textbox'
        };

        if (errorMessage) {
            attributes['aria-describedby'] = `${id}-error`;
            attributes['aria-invalid'] = 'true';
        }

        return attributes;
    }

    /** Asks for an address and links the selected text to it. An empty answer removes the link. */
    private handleLink() {
        const href = window.prompt('Link address');

        if (href === null || !this.editor) {
            return;
        }

        const chain = this.editor.chain().focus().extendMarkRange('link');

        if (href) {
            chain.setLink({ href }).run();
        } else {
            chain.unsetLink().run();
        }
    }

    /** One toolbar button, pressed while its formatting applies at the cursor. */
    private renderButton(label: string, text: string, isActive: boolean, onPress: () => void) {
        return (
            <Button
                aria-label={label}
                aria-pressed={isActive}
                className={isActive ? 'bg-safetyYellow font-bold text-black' : 'font-bold'}
                key={label}
                onPress={onPress}
                size='sm'
                type='button'
                variant={isActive ? 'solid' : 'flat'}
            >
                {text}
            </Button>
        );
    }

    private renderToolbar() {
        const { editor } = this;

        if (!editor) {
            return null;
        }

        return (
            <div aria-label='Formatting' className='flex flex-wrap gap-1 p-2' role='toolbar'>
                {([1, 2, 3] as const).map((level) =>
                    this.renderButton(`H${level} heading`, `H${level}`, editor.isActive('heading', { level }), () =>
                        editor.chain().focus().toggleHeading({ level }).run()
                    )
                )}
                {this.renderButton('Bold', 'Bold', editor.isActive('bold'), () =>
                    editor.chain().focus().toggleBold().run()
                )}
                {this.renderButton('Italic', 'Italic', editor.isActive('italic'), () =>
                    editor.chain().focus().toggleItalic().run()
                )}
                {this.renderButton('Bulleted list', '• List', editor.isActive('bulletList'), () =>
                    editor.chain().focus().toggleBulletList().run()
                )}
                {this.renderButton('Numbered list', 'Numbered', editor.isActive('orderedList'), () =>
                    editor.chain().focus().toggleOrderedList().run()
                )}
                {this.renderButton('Code block', 'Code', editor.isActive('codeBlock'), () =>
                    editor.chain().focus().toggleCodeBlock().run()
                )}
                {this.renderButton('Link', 'Link', editor.isActive('link'), () => this.handleLink())}
            </div>
        );
    }

    render() {
        const { errorMessage, id, label, onChange, placeholder, value } = this.props;
        const { isMarkdown } = this.state;

        return (
            <div className='flex flex-col gap-2 w-full'>
                <div className='flex items-center justify-between'>
                    <span className='font-bold text-greenDarkest text-md' id={`${id}-label`}>
                        {label}
                    </span>
                    <Switch
                        isSelected={isMarkdown}
                        onValueChange={(next) => this.setState({ isMarkdown: next })}
                        size='sm'
                    >
                        Markdown
                    </Switch>
                </div>
                {isMarkdown ? (
                    <Textarea
                        aria-label={`${label} (Markdown)`}
                        classNames={{ inputWrapper: ['p-4!'] }}
                        isInvalid={Boolean(errorMessage)}
                        minRows={6}
                        onValueChange={onChange}
                        placeholder={placeholder}
                        value={value}
                    />
                ) : (
                    <div className={`bg-default-100 rounded-medium ${errorMessage ? 'border-2 border-danger' : ''}`}>
                        {this.renderToolbar()}
                        <EditorContent
                            className='[&_.tiptap]:min-h-40 [&_.tiptap_h1]:font-bold [&_.tiptap_h1]:text-2xl [&_.tiptap_h2]:font-bold [&_.tiptap_h2]:text-xl [&_.tiptap_h3]:font-bold [&_.tiptap_h3]:text-lg [&_.tiptap]:outline-none [&_.tiptap]:p-4 [&_.tiptap:focus-visible]:ring-2 [&_.tiptap:focus-visible]:ring-black [&_.tiptap:focus-visible]:ring-inset [&_.tiptap_a]:text-primary [&_.tiptap_a]:underline [&_.tiptap_ol]:list-decimal [&_.tiptap_ol]:pl-6 [&_.tiptap_pre]:bg-default-200 [&_.tiptap_pre]:p-2 [&_.tiptap_pre]:rounded-md [&_.tiptap_ul]:list-disc [&_.tiptap_ul]:pl-6'
                            editor={this.editor}
                        />
                    </div>
                )}
                {errorMessage && (
                    <p className='text-danger text-sm' id={`${id}-error`} role='alert'>
                        {errorMessage}
                    </p>
                )}
            </div>
        );
    }
}
