// Custom Modules
import { podcastSocialSchema } from '@mayday-command/utils/schema/PodcastSocial.schema';
import {
    SocialPlatformKey,
    socialLinkErrorMessage,
    socialPlatforms
} from '@mayday-command/utils/schema/shared/SocialPlatforms.schema';

const platforms = Object.keys(socialPlatforms) as SocialPlatformKey[];

function check(platform: SocialPlatformKey, value: string) {
    return podcastSocialSchema.shape[platform].safeParse(value);
}

describe('social link formats', () => {
    it.each(platforms)('accepts the example shown for %s', (platform) => {
        expect(check(platform, socialPlatforms[platform].example).success).toBe(true);
    });

    it.each(platforms)('accepts a blank %s link, since the field is optional', (platform) => {
        expect(check(platform, '').success).toBe(true);
    });

    it.each(platforms)('rejects the %s example with a trailing slash, naming the format', (platform) => {
        const result = check(platform, `${socialPlatforms[platform].example}/`);

        expect(result.success).toBe(false);
        expect(result.error?.issues[0].message).toBe(socialLinkErrorMessage(platform));
        expect(socialLinkErrorMessage(platform)).toContain(socialPlatforms[platform].example);
        expect(socialLinkErrorMessage(platform)).toContain(socialPlatforms[platform].label);
    });

    it.each(platforms)('rejects a %s link that is not https', (platform) => {
        expect(check(platform, socialPlatforms[platform].example.replace('https://', 'http://')).success).toBe(false);
    });

    it.each(platforms)('rejects a %s link with only the address of the site', (platform) => {
        const host = new URL(socialPlatforms[platform].example).origin;

        expect(check(platform, host).success).toBe(false);
        expect(check(platform, `${host}/`).success).toBe(false);
    });

    it.each(platforms)('rejects a %s link on a site whose name only ends the same way', (platform) => {
        expect(check(platform, socialPlatforms[platform].example.replace('://', '://not')).success).toBe(false);
    });

    it('accepts the address with or without www', () => {
        expect(check('facebook', 'https://www.facebook.com/carbondigitalus').success).toBe(true);
        expect(check('facebook', 'https://facebook.com/carbondigitalus').success).toBe(true);
        expect(check('instagram', 'https://www.instagram.com/carbon.digital').success).toBe(true);
    });

    it('rejects an address that continues the site name, such as facebook.comx', () => {
        expect(check('facebook', 'https://www.facebook.comx').success).toBe(false);
        expect(check('facebook', 'https://www.facebook.comx/username').success).toBe(false);
    });

    it('accepts the other forms each platform uses', () => {
        expect(check('facebook', 'https://www.facebook.com/profile.php?id=12345').success).toBe(true);
        expect(check('twitter', 'https://twitter.com/username').success).toBe(true);
        expect(check('youtube', 'https://www.youtube.com/@username').success).toBe(true);
        expect(check('youtube', 'https://www.youtube.com/c/name').success).toBe(true);
        expect(check('linkedin', 'https://www.linkedin.com/in/name').success).toBe(true);
        expect(check('github', 'https://github.com/org/repo').success).toBe(true);
    });

    it('rejects a TikTok link without the @', () => {
        expect(check('tiktok', 'https://www.tiktok.com/username').success).toBe(false);
    });
});
