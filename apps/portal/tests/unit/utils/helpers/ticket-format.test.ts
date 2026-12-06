// Custom Modules
import { formatSize, formatTime } from '../../../../src/utils/helpers/ticket-format';

describe('formatTime', () => {
    it('gives a date and time, or nothing', () => {
        expect(formatTime(new Date('2026-12-01T10:00:00Z'))).toMatch(/2026/);
        expect(formatTime()).toBe('');
    });
});

describe('formatSize', () => {
    it.each([
        [undefined, '1 KB'],
        [10, '1 KB'],
        [2048, '2 KB'],
        [3 * 1024 * 1024, '3.0 MB']
    ])('shows %s bytes as %s', (bytes, text) => {
        expect(formatSize(bytes)).toBe(text);
    });
});
