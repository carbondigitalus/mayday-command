// NPM Modules
import { render } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import OrganizationContext, { OrganizationContextValue } from '../../../../src/utils/context/organization.context';

/** Renders a consumer, inside a provider when `provided` is given, and returns the value it received. */
function readContext(provided?: OrganizationContextValue): OrganizationContextValue | undefined {
    let received: OrganizationContextValue | undefined;

    const consumer = (
        <OrganizationContext.Consumer>
            {(value) => {
                received = value;
                return null;
            }}
        </OrganizationContext.Consumer>
    );

    render(
        provided ? <OrganizationContext.Provider value={provided}>{consumer}</OrganizationContext.Provider> : consumer
    );

    return received;
}

describe('OrganizationContext', () => {
    it('defaults to no organization, an empty list and a modal opener that does nothing', () => {
        const value = readContext();

        expect(value?.organization).toBeNull();
        expect(value?.organizationList).toEqual([]);
        expect(value?.openCreateOrganizationModal()).toBeUndefined();
    });

    it('gives consumers the value passed to the provider', () => {
        const provided = { openCreateOrganizationModal: jest.fn(), organization: null, organizationList: [] };

        expect(readContext(provided)).toBe(provided);
    });
});
