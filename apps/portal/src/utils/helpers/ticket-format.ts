/** A date and time for display. */
export function formatTime(value?: Date): string {
    return value ? new Date(value).toLocaleString('en-US') : '';
}

/** A file's size for display, in kilobytes or megabytes. */
export function formatSize(bytes = 0): string {
    return bytes >= 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
