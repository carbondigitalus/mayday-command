// NPM Modules
import { z } from 'zod';

interface SocialPlatform {
    /** An address in the format the platform's field accepts. The field shows it as its placeholder, and the error
     * message uses it as the example. */
    example: string;
    label: string;
    pattern: RegExp;
}

/** A link on one of `hosts` (with or without "www."), over https, followed by a path made of `path`, with no trailing
 * slash. A query string may follow the path. */
function socialLinkPattern(hosts: string, path: string) {
    return new RegExp(`^https:\\/\\/(?:www\\.)?(?:${hosts})\\/${path}(?:\\?[^\\s#]*)?$`);
}

/** The social links an entity can have, and the format each one accepts. Shared by every entity's Social schema
 * (business/directory/nonprofit/podcast) and by the fields that collect them. */
export const socialPlatforms = {
    dribbble: {
        example: 'https://dribbble.com/username',
        label: 'Dribbble',
        pattern: socialLinkPattern('dribbble\\.com', '[\\w-]+')
    },
    facebook: {
        example: 'https://www.facebook.com/username',
        label: 'Facebook',
        pattern: socialLinkPattern('facebook\\.com', '[\\w.-]+(?:\\/[\\w.-]+)*')
    },
    github: {
        example: 'https://github.com/username',
        label: 'GitHub',
        pattern: socialLinkPattern('github\\.com', '[\\w.-]+(?:\\/[\\w.-]+)?')
    },
    instagram: {
        example: 'https://instagram.com/username',
        label: 'Instagram',
        pattern: socialLinkPattern('instagram\\.com', '[\\w.]+')
    },
    linkedin: {
        example: 'https://www.linkedin.com/company/name',
        label: 'LinkedIn',
        pattern: socialLinkPattern('linkedin\\.com', '(?:company|in|school)\\/[\\w%.-]+')
    },
    pinterest: {
        example: 'https://www.pinterest.com/username',
        label: 'Pinterest',
        pattern: socialLinkPattern('pinterest\\.com', '[\\w.-]+(?:\\/[\\w.-]+)?')
    },
    snapchat: {
        example: 'https://www.snapchat.com/add/username',
        label: 'Snapchat',
        pattern: socialLinkPattern('snapchat\\.com', 'add\\/[\\w.-]+')
    },
    tiktok: {
        example: 'https://www.tiktok.com/@username',
        label: 'TikTok',
        pattern: socialLinkPattern('tiktok\\.com', '@[\\w.-]+')
    },
    twitch: {
        example: 'https://www.twitch.tv/username',
        label: 'Twitch',
        pattern: socialLinkPattern('twitch\\.tv', '\\w+')
    },
    twitter: {
        example: 'https://x.com/username',
        label: 'X (Twitter)',
        pattern: socialLinkPattern('x\\.com|twitter\\.com', '\\w+')
    },
    youtube: {
        example: 'https://www.youtube.com/channel/id',
        label: 'YouTube',
        pattern: socialLinkPattern('youtube\\.com', '(?:@[\\w.-]+|(?:channel|c|user)\\/[\\w.-]+)')
    }
} as const satisfies Record<string, SocialPlatform>;

export type SocialPlatformKey = keyof typeof socialPlatforms;

/** Per-platform URL patterns, shared by every entity's Social schema (business/directory/nonprofit/podcast). */
export const socialPlatformPatterns = Object.fromEntries(
    Object.entries(socialPlatforms).map(([key, platform]) => [key, platform.pattern])
) as { [Key in SocialPlatformKey]: RegExp };

/** What a platform's link must look like, for a field that doesn't match. Names the format, with the example. */
export function socialLinkErrorMessage(platform: SocialPlatformKey) {
    const { example, label } = socialPlatforms[platform];

    return `${label} links look like ${example}, with no trailing slash.`;
}

/** A social link field: blank is valid (the field is optional), otherwise it must be a link in the platform's format.
 * Also checks a single field on its own, for validating as the value changes. */
export function socialLink(platform: SocialPlatformKey) {
    return z
        .string()
        .refine((value) => value === '' || socialPlatforms[platform].pattern.test(value), {
            message: socialLinkErrorMessage(platform)
        })
        .optional();
}
