// Core Modules
import { isUtf8 } from 'node:buffer';

/** The first bytes of every ZIP archive, and so of every DOCX. */
const zipSignature = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

/** The binary file types the API recognizes, by the signature bytes each one starts with. */
const signatures: { contentType: string; matches: (bytes: Buffer) => boolean }[] = [
    {
        contentType: 'image/png',
        matches: (bytes) => bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    },
    {
        contentType: 'image/jpeg',
        matches: (bytes) => bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
    },
    {
        contentType: 'image/webp',
        matches: (bytes) =>
            bytes.subarray(0, 4).toString('latin1') === 'RIFF' && bytes.subarray(8, 12).toString('latin1') === 'WEBP'
    },
    {
        contentType: 'application/pdf',
        matches: (bytes) => bytes.subarray(0, 5).toString('latin1') === '%PDF-'
    },
    {
        contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        matches: (bytes) =>
            bytes.subarray(0, 4).equals(zipSignature) &&
            bytes.includes('[Content_Types].xml') &&
            bytes.includes('word/')
    }
];

/** The file's real type, read from its contents rather than trusted from its name or the browser's claim. Binary types
 * are matched by their signature bytes. A DOCX is a ZIP archive whose file list names `[Content_Types].xml` and the
 * `word/` folder; ZIP stores those names uncompressed, so they can be found without unpacking it. Legacy `.doc` files
 * aren't recognized. A file with no signature counts as text when it's valid UTF-8 with no NUL bytes, and as JSON when
 * that text is an object or array that parses. `null` for anything else, which callers refuse. */
export default function detectContentType(bytes: Buffer): string | null {
    return signatures.find((signature) => signature.matches(bytes))?.contentType ?? detectText(bytes);
}

/** `application/json` or `text/plain` for a file that's text, `null` otherwise. An empty file isn't text. */
function detectText(bytes: Buffer): string | null {
    if (!bytes.length || bytes.includes(0) || !isUtf8(bytes)) {
        return null;
    }

    return isJSON(new TextDecoder().decode(bytes)) ? 'application/json' : 'text/plain';
}

/** Whether `text` is a JSON object or array. A bare number or string also parses as JSON, but that's just text. */
function isJSON(text: string): boolean {
    const trimmed = text.trim();

    if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
        return false;
    }

    try {
        JSON.parse(trimmed);

        return true;
    } catch {
        return false;
    }
}
