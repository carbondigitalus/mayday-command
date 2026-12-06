/** Suggests a slug for `text`: lowercase, accents removed, and every other run of characters that aren't letters or
 * digits turned into a single hyphen, with none at either end. Empty when `text` has no letter or digit. */
export function slugify(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean)
        .join('-');
}
