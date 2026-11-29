// Custom Modules
import { getOrganizationLogoURL } from '@/utils/organization/getOrganizationLogoURL';

describe('getOrganizationLogoURL', () => {
    const originalUploadsURL = process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS;

    beforeEach(() => {
        process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = 'https://storage.example.test/images';
    });

    afterEach(() => {
        process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS = originalUploadsURL;
    });

    it('builds the URL from the uploads storage URL and the logo blob name', () => {
        expect(getOrganizationLogoURL({ logo: 'organization-logo-org-1.png' })).toBe(
            'https://storage.example.test/images/organization-logo-org-1.png'
        );
    });

    it('falls back to the default logo when the logo is undefined', () => {
        expect(getOrganizationLogoURL({})).toBe('https://storage.example.test/images/default-logo.png');
    });

    it('falls back to the default logo when the logo is null or empty', () => {
        expect(getOrganizationLogoURL({ logo: null as unknown as string })).toBe(
            'https://storage.example.test/images/default-logo.png'
        );
        expect(getOrganizationLogoURL({ logo: '' })).toBe('https://storage.example.test/images/default-logo.png');
    });
});
