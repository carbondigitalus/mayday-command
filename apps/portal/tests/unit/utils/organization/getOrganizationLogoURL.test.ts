// Shared Modules
import AssetDTO from '@mayday-command/utils/dtos/Asset.dto';

// Custom Modules
import { defaultOrganizationLogoURL, getOrganizationLogoURL } from '@/utils/organization/getOrganizationLogoURL';

describe('getOrganizationLogoURL', () => {
    const originalAPIURL = process.env.NEXT_PUBLIC_API_URL;

    beforeEach(() => {
        process.env.NEXT_PUBLIC_API_URL = 'https://api.example.test';
    });

    afterEach(() => {
        process.env.NEXT_PUBLIC_API_URL = originalAPIURL;
    });

    it("loads an uploaded logo through the API's asset route", () => {
        const logo = Object.assign(new AssetDTO(), { id: 'asset-1', fileName: 'logo.png' });

        expect(getOrganizationLogoURL({ logo })).toBe('https://api.example.test/asset/asset-1');
    });

    it('falls back to the default logo when the organization has none', () => {
        expect(getOrganizationLogoURL({})).toBe(defaultOrganizationLogoURL);
        expect(getOrganizationLogoURL({ logo: null })).toBe(defaultOrganizationLogoURL);
    });
});
