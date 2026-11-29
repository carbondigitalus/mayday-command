// Custom Modules
import formatDuration from 'src/utils/helpers/formatDuration';

describe('formatDuration', () => {
    const minuteMS = 60 * 1000;

    it.each([
        ['ten minutes', 10 * minuteMS, '10 minutes'],
        ['one minute', minuteMS, '1 minute'],
        ['a whole hour', 60 * minuteMS, '1 hour'],
        ['whole hours', 3 * 60 * minuteMS, '3 hours'],
        ['a whole day', 24 * 60 * minuteMS, '1 day'],
        ['whole days', 7 * 24 * 60 * minuteMS, '7 days']
    ])('reads %s as "%s"', (_name, durationMS, expected) => {
        expect(formatDuration(durationMS)).toBe(expected);
    });

    it('keeps an hour and a half in minutes instead of rounding up to 2 hours', () => {
        expect(formatDuration(90 * minuteMS)).toBe('90 minutes');
    });

    it('rounds to the nearest minute, so a send a moment later still reads the full lifetime', () => {
        expect(formatDuration(10 * minuteMS - 400)).toBe('10 minutes');
        expect(formatDuration(7 * 24 * 60 * minuteMS - 5000)).toBe('7 days');
    });

    it('never reads less than 1 minute, even with no time left', () => {
        expect(formatDuration(10 * 1000)).toBe('1 minute');
        expect(formatDuration(-5000)).toBe('1 minute');
    });
});
