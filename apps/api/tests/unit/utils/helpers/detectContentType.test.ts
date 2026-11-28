// NPM Modules
import sharp from 'sharp';

// Custom Modules
import detectContentType from 'src/utils/helpers/detectContentType';

describe('detectContentType', () => {
    const image = (format: 'jpeg' | 'png' | 'webp') =>
        sharp({ create: { background: 'red', channels: 3, height: 4, width: 4 } })
            .toFormat(format)
            .toBuffer();

    const zip = (...fileNames: string[]) =>
        Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]), Buffer.from(fileNames.join(''))]);

    it.each([
        ['png', 'image/png'],
        ['jpeg', 'image/jpeg'],
        ['webp', 'image/webp']
    ] as const)('recognizes a real %s file from its contents', async (format, contentType) => {
        expect(detectContentType(await image(format))).toBe(contentType);
    });

    it('recognizes a PDF', () => {
        expect(detectContentType(Buffer.from('%PDF-1.7\n...'))).toBe('application/pdf');
    });

    it('recognizes a DOCX: a ZIP that lists [Content_Types].xml and word/', () => {
        expect(detectContentType(zip('[Content_Types].xml', 'word/document.xml'))).toBe(
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
    });

    it.each([
        ['a JSON object', '{"ticket": 1042}'],
        ['a JSON array', '[1, 2, 3]'],
        ['JSON with a byte order mark and whitespace', '﻿  \n{"a": true}\n']
    ])('recognizes %s', (_name, text) => {
        expect(detectContentType(Buffer.from(text))).toBe('application/json');
    });

    it.each([
        ['plain text', 'Water leak in unit 4B'],
        ['text that looks like JSON but does not parse', '{not json'],
        ['a bare number, which parses as JSON but is just text', '42'],
        ['an HTML page, which is stored as plain text and never as HTML', '<html><script>alert(1)</script></html>']
    ])('treats %s as plain text', (_name, text) => {
        expect(detectContentType(Buffer.from(text))).toBe('text/plain');
    });

    it.each([
        ['a GIF', Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00, 0x01, 0x00])],
        [
            'a legacy DOC, which is no longer accepted',
            Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0x00])
        ],
        ['a ZIP that is not a Word document', zip('[Content_Types].xml', 'xl/workbook.xml')],
        ['bytes that are not valid UTF-8', Buffer.from([0x48, 0x69, 0xc3, 0x28])],
        ['text with a NUL byte', Buffer.from('abc\u0000def')],
        ['an empty file', Buffer.alloc(0)]
    ])('returns null for %s', (_name, bytes) => {
        expect(detectContentType(bytes)).toBeNull();
    });
});
