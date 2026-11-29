/** The Mac OS Roman character for each of its bytes 0x80 to 0xFF. */
const macRomanCharacterByByte = (() => {
    const decoder = new TextDecoder('macintosh');
    const characters = new Map<string, number>();

    for (let byte = 0x80; byte <= 0xff; byte += 1) {
        characters.set(decoder.decode(Uint8Array.of(byte)), byte);
    }

    return characters;
})();

/** Undoes UTF-8 text that was read as Mac OS Roman, which turns "São Tomé & Príncipe" into "S√£o Tom√© & Pr√≠ncipe".
 * A name that isn't garbled that way is returned as it is. */
function repairEncoding(name: string): string {
    if (!/[^\x00-\x7f]/.test(name)) {
        return name;
    }

    const bytes: number[] = [];

    for (const character of name) {
        const code = character.codePointAt(0) ?? 0;
        const byte = code < 0x80 ? code : macRomanCharacterByByte.get(character);

        if (byte === undefined) {
            return name;
        }

        bytes.push(byte);
    }

    const repaired = new TextDecoder('utf-8').decode(Uint8Array.from(bytes));

    return repaired.includes('�') ? name : repaired;
}

/** A country name as the country list shows it: written in plain ASCII, without accents ("Sao Tome & Principe",
 * "Curacao"), whether it arrives correct, accented, or garbled by a bad encoding. */
export function sanitizeCountryName(name: string): string {
    return repairEncoding(name).normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}
