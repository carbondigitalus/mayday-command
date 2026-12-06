// NPM Modules
import { fireEvent, render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AttachmentPicker from '@/components/molecules/attachment-picker.molecule';

/** HeroUI's button ripple loads its animation with a dynamic import, which Jest can't run. */
jest.mock('@heroui/ripple', () => ({
    Ripple: () => null,
    useRipple: () => ({ onClear: jest.fn(), onPress: jest.fn(), ripples: [] })
}));

/** Keeps the files the way a parent form would. */
class Holder extends React.Component<Record<string, never>, { fileList: File[] }> {
    state = { fileList: [] as File[] };

    render() {
        return (
            <AttachmentPicker
                fileList={this.state.fileList}
                id='files'
                onFileListChange={(fileList) => this.setState({ fileList })}
            />
        );
    }
}

function file(name: string, type: string, size?: number) {
    const made = new File(['x'], name, { type });

    if (size) {
        Object.defineProperty(made, 'size', { value: size });
    }

    return made;
}

function attach(files: File[]) {
    fireEvent.change(screen.getByLabelText(/Attachments/), { target: { files } });
}

describe('AttachmentPicker', () => {
    it('accumulates files and lets one be removed', () => {
        render(<Holder />);
        attach([file('a.txt', 'text/plain'), file('b.pdf', 'application/pdf')]);
        attach([file('c.png', 'image/png')]);

        expect(screen.getByText('a.txt')).toBeTruthy();
        expect(screen.getByText('c.png')).toBeTruthy();

        fireEvent.click(screen.getByRole('button', { name: 'Remove a.txt' }));

        expect(screen.queryByText('a.txt')).toBeNull();
        expect(screen.getByText('b.pdf')).toBeTruthy();
    });

    it('refuses a file that is too big or the wrong type, and keeps the rest', () => {
        render(<Holder />);
        attach([
            file('big.txt', 'text/plain', 6 * 1024 * 1024),
            file('run.exe', 'application/x-msdownload'),
            file('ok.txt', 'text/plain')
        ]);

        expect(screen.getByText(/big.txt: files can be up to 5 MB/)).toBeTruthy();
        expect(screen.getByText(/run.exe: this type of file can't be attached/)).toBeTruthy();
        expect(screen.getByText('ok.txt')).toBeTruthy();
        expect(screen.queryByText('big.txt')).toBeNull();
    });

    it('refuses files past the count limit, then clears the message on the next good choice', () => {
        render(<Holder />);
        attach(Array.from({ length: 6 }, (_value, index) => file(`f${index}.txt`, 'text/plain')));

        expect(screen.getByText(/f5.txt: at most 5 files/)).toBeTruthy();

        fireEvent.click(screen.getByRole('button', { name: 'Remove f0.txt' }));
        attach([file('g.txt', 'text/plain')]);

        expect(screen.queryByRole('alert')).toBeNull();
    });

    it('handles a change with no files', () => {
        render(<Holder />);
        fireEvent.change(screen.getByLabelText(/Attachments/), { target: { files: null } });

        expect(screen.queryByRole('listitem')).toBeNull();
    });

    describe('dropping files', () => {
        const dropArea = () => screen.getByRole('group', { name: 'Drop files to attach' });

        it('says files can be dropped, and adds the ones dropped', () => {
            render(<Holder />);

            expect(screen.getByText('Drag and drop files here')).toBeTruthy();

            fireEvent.drop(dropArea(), { dataTransfer: { files: [file('dropped.txt', 'text/plain')] } });

            expect(screen.getByText('dropped.txt')).toBeTruthy();
        });

        it('applies the same limits to dropped files', () => {
            render(<Holder />);
            fireEvent.drop(dropArea(), { dataTransfer: { files: [file('run.exe', 'application/x-msdownload')] } });

            expect(screen.getByText(/run.exe: this type of file can't be attached/)).toBeTruthy();
            expect(screen.queryByText('run.exe')).toBeNull();
        });

        it('highlights the box while files are over it', () => {
            render(<Holder />);

            fireEvent.dragOver(dropArea());

            expect(dropArea().className).toContain('bg-safetyYellow/30');

            fireEvent.dragLeave(dropArea());

            expect(dropArea().className).not.toContain('bg-safetyYellow/30');

            fireEvent.dragOver(dropArea());
            fireEvent.drop(dropArea(), { dataTransfer: { files: [] } });

            expect(dropArea().className).not.toContain('bg-safetyYellow/30');
        });
    });

    it('opens the file chooser from the Browse button', () => {
        render(<Holder />);

        const input = screen.getByLabelText(/Attachments/) as HTMLInputElement;
        const click = jest.spyOn(input, 'click').mockImplementation(() => undefined);

        fireEvent.click(screen.getByRole('button', { name: 'Browse files' }));

        expect(click).toHaveBeenCalled();
    });
});
