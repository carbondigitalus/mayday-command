/** The types of file a ticket message may carry: PNG, JPEG, PDF, plain text, JSON or DOCX. */
export const attachmentContentTypes: string[] = [
    'application/json',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'text/plain'
];

/** The most files one ticket message can carry. */
export const attachmentMaxCount = 5;

/** The largest file a ticket message can carry, in bytes: 5 MB. */
export const attachmentMaxBytes = 5 * 1024 * 1024;
