// Shared Modules
import { logos } from '@mayday-command/branding-config';
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

/** Where the default logo lives, for an organization that hasn't uploaded one: the brand's horizontal logo. */
export const defaultOrganizationLogoURL = logos.horizontalBlack.path;

/** Where `organization`'s logo loads from. Uploaded logos are private files, served through the API's
 * `/asset/:assetID` route, which checks the signed-in account may see it and redirects to a short-lived link. An
 * organization with no logo gets the {@link defaultOrganizationLogoURL}. */
export function getOrganizationLogoURL(organization: Pick<OrganizationDTO, 'logo'>): string {
    return organization.logo?.id
        ? `${process.env.NEXT_PUBLIC_API_URL}/asset/${organization.logo.id}`
        : defaultOrganizationLogoURL;
}
