// Custom Modules
import { mediaUploadSchema } from '../../../../src/schema/shared/MediaUpload.schema';

const fiveMB = 5 * 1024 * 1024;

/** A file of `size` bytes with the MIME `type`. */
function fileOf(size: number, type = 'image/png') {
    return new File([new Uint8Array(size)], 'logo', { type });
}

describe('mediaUploadSchema', () => {
    it('accepts an image of exactly 5MB', () => {
        expect(mediaUploadSchema.safeParse(fileOf(fiveMB)).success).toBe(true);
    });

    it.each([
        ['something that is not a file', 'logo.png', 'Please select a file to upload.'],
        ['a file that is not an image', fileOf(1, 'application/pdf'), 'File must be an image.'],
        ['an image over 5MB', fileOf(fiveMB + 1), 'Image must be 5MB or smaller.']
    ])('rejects %s', (_, value, message) => {
        expect(mediaUploadSchema.safeParse(value).error?.issues[0].message).toBe(message);
    });
});
