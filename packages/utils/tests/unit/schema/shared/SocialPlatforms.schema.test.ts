// Custom Modules
import {
    SocialPlatformKey,
    socialLink,
    socialLinkErrorMessage,
    socialPlatformPatterns,
    socialPlatforms
} from '../../../../src/schema/shared/SocialPlatforms.schema';

/** Every platform's key. `Object.keys` types them as plain strings, so each is checked against the table. */
const platforms = Object.keys(socialPlatforms).filter((key): key is SocialPlatformKey => key in socialPlatforms);

describe.each(platforms)('%s links', (platform) => {
    const { example, label, pattern } = socialPlatforms[platform];

    it('accepts its own example, a query string, and a blank field', () => {
        expect(socialLink(platform).safeParse(example).success).toBe(true);
        expect(socialLink(platform).safeParse(`${example}?ref=1`).success).toBe(true);
        expect(socialLink(platform).safeParse('').success).toBe(true);
        expect(socialLink(platform).safeParse(undefined).success).toBe(true);
    });

    it.each([
        ['http', example.replace('https:', 'http:')],
        ['a trailing slash', `${example}/`],
        ['another site', 'https://example.com/username']
    ])('rejects %s, naming the format', (_, value) => {
        const result = socialLink(platform).safeParse(value);

        expect(result.error?.issues[0].message).toBe(socialLinkErrorMessage(platform));
        expect(socialLinkErrorMessage(platform)).toBe(`${label} links look like ${example}, with no trailing slash.`);
    });

    it('exposes its pattern', () => {
        expect(socialPlatformPatterns[platform]).toBe(pattern);
    });
});
