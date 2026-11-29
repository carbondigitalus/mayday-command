// NPM Modules
import { z } from 'zod';

const maxFileSizeBytes = 5 * 1024 * 1024;

/** Shared by every logo/cover-image form (business, directory, nonprofit, podcast, organization). */
export const mediaUploadSchema = z
    .instanceof(File, { message: 'Please select a file to upload.' })
    .refine((file) => file.type.startsWith('image/'), 'File must be an image.')
    .refine((file) => file.size <= maxFileSizeBytes, 'Image must be 5MB or smaller.');

export type MediaUpload = z.infer<typeof mediaUploadSchema>;
