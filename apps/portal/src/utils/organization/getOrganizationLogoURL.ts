// Custom Modules
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

/** Public URL of `organization`'s logo, or the platform default when it has none. */
export function getOrganizationLogoURL(organization: Pick<OrganizationDTO, 'logo'>): string {
    return `${process.env.NEXT_PUBLIC_STORAGE_URL_UPLOADS}/${organization.logo || 'default-logo.png'}`;
}
