import { hasAnyModuleRole } from '@/utils/access/hasRole';

const grant = (moduleKey: string | undefined, status = 'active', roleName = 'editor') =>
    ({ role: moduleKey === undefined ? undefined : { module: { key: moduleKey }, name: roleName }, status }) as any;

describe('hasAnyModuleRole', () => {
    it('is true for an active grant under one of the modules', () => {
        expect(hasAnyModuleRole({ accessList: [grant('cms')] } as any, ['platform', 'cms', 'magazine'])).toBe(true);
    });

    it.each(['platform', 'cms', 'magazine'])('accepts the %s module', (moduleKey) => {
        expect(hasAnyModuleRole({ accessList: [grant(moduleKey)] } as any, ['platform', 'cms', 'magazine'])).toBe(true);
    });

    it('accepts any role name under the module', () => {
        expect(hasAnyModuleRole({ accessList: [grant('cms', 'active', 'contributor')] } as any, ['cms'])).toBe(true);
        expect(hasAnyModuleRole({ accessList: [grant('cms', 'active', 'anything')] } as any, ['cms'])).toBe(true);
    });

    it('is false for a grant under a different module', () => {
        expect(hasAnyModuleRole({ accessList: [grant('organization')] } as any, ['platform', 'cms', 'magazine'])).toBe(
            false
        );
    });

    it('ignores grants that are not active', () => {
        expect(hasAnyModuleRole({ accessList: [grant('cms', 'revoked')] } as any, ['cms'])).toBe(false);
        expect(hasAnyModuleRole({ accessList: [grant('cms', 'pending')] } as any, ['cms'])).toBe(false);
    });

    it('is true when any one of several grants qualifies', () => {
        const account = { accessList: [grant('organization'), grant('cms', 'revoked'), grant('magazine')] } as any;

        expect(hasAnyModuleRole(account, ['cms', 'magazine'])).toBe(true);
    });

    it('ignores a grant with no role', () => {
        expect(hasAnyModuleRole({ accessList: [grant(undefined)] } as any, ['cms'])).toBe(false);
    });

    it('is false for no modules, an empty access list, or a missing account', () => {
        expect(hasAnyModuleRole({ accessList: [grant('cms')] } as any, [])).toBe(false);
        expect(hasAnyModuleRole({ accessList: [] } as any, ['cms'])).toBe(false);
        expect(hasAnyModuleRole({} as any, ['cms'])).toBe(false);
        expect(hasAnyModuleRole(null, ['cms'])).toBe(false);
        expect(hasAnyModuleRole(undefined, ['cms'])).toBe(false);
    });
});
