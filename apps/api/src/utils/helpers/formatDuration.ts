/** One minute, in milliseconds. */
const minuteMS = 60 * 1000;

/** `durationMS` as people read it in an email, such as `10 minutes`, `2 hours` or `7 days`. It rounds to the nearest
 * minute, then uses hours or days only when they come out whole, so an hour and a half reads `90 minutes` instead of
 * rounding up to `2 hours`: the email never promises noticeably more time than there is. Anything under a minute
 * reads `1 minute`. */
export default function formatDuration(durationMS: number): string {
    const minutes = Math.max(Math.round(durationMS / minuteMS), 1);

    if (minutes % (24 * 60) === 0) {
        return plural(minutes / (24 * 60), 'day');
    }

    if (minutes % 60 === 0) {
        return plural(minutes / 60, 'hour');
    }

    return plural(minutes, 'minute');
}

/** `count` and `unit`, with an `s` unless the count is one. */
function plural(count: number, unit: string): string {
    return `${count} ${unit}${count === 1 ? '' : 's'}`;
}
