// NPM Modules
import React from 'react';

// Custom Modules
import OrganizationDTO from '@mayday-command/utils/dtos/Organization.dto';

export interface OrganizationContextValue {
    organization: OrganizationDTO | null;
    organizationList: OrganizationDTO[];
    /** Opens the shared "create an organization" modal owned by
     * `PortalTemplate`, so any page (not just the onboarding flow) can
     * trigger it — e.g. the "Add Organization" button on `/organization`. */
    openCreateOrganizationModal: () => void;
}

const OrganizationContext = React.createContext<OrganizationContextValue>({
    organization: null,
    organizationList: [],
    openCreateOrganizationModal: () => {}
});
export default OrganizationContext;
