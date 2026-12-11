// NPM Modules
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { In, Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import Membership from 'src/database/membership.entity';
import deactivatedOrganizationMessage from 'src/utils/constants/deactivated-organization';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';
import RequiresRoleMetadata from 'src/utils/interfaces/RequiresRoleMetadata.interface';

describe('RolesGuard', () => {
    let membershipRepository: { exists: jest.Mock };
    let reflector: { get: jest.Mock };
    let guard: RolesGuard;

    const buildContext = (request: { account?: Partial<Account>; method?: string; params?: Record<string, string> }) =>
        ({
            getHandler: () => undefined,
            switchToHttp: () => ({ getRequest: () => request })
        }) as unknown as ExecutionContext;

    const requireRole = (requirement: RequiresRoleMetadata | undefined) => reflector.get.mockReturnValue(requirement);

    beforeEach(() => {
        membershipRepository = { exists: jest.fn().mockResolvedValue(false) };
        reflector = { get: jest.fn() };
        guard = new RolesGuard(
            reflector as unknown as Reflector,
            membershipRepository as unknown as Repository<Membership>
        );
    });

    it('lets a route with no requirement through', async () => {
        requireRole(undefined);

        await expect(guard.canActivate(buildContext({}))).resolves.toBe(true);
    });

    it('refuses a request with no signed-in account', async () => {
        requireRole({ role: AccountRole.PlatformAdmin });

        await expect(guard.canActivate(buildContext({}))).rejects.toThrow(
            new ForbiddenException('Authentication required.')
        );
    });

    it("lets an account through when its role is the route's role", async () => {
        requireRole({ role: AccountRole.PlatformAdmin });

        await expect(
            guard.canActivate(buildContext({ account: { id: 'acc-1', role: AccountRole.PlatformAdmin } }))
        ).resolves.toBe(true);
    });

    it('lets an account through when its role is any of the listed roles', async () => {
        requireRole({ role: [AccountRole.PlatformAdmin, AccountRole.PlatformAgent] });

        await expect(
            guard.canActivate(buildContext({ account: { id: 'acc-1', role: AccountRole.PlatformAgent } }))
        ).resolves.toBe(true);
    });

    it('refuses an account with a different role', async () => {
        requireRole({ role: AccountRole.PlatformAdmin });

        await expect(
            guard.canActivate(buildContext({ account: { id: 'acc-1', role: AccountRole.PlatformAgent } }))
        ).rejects.toThrow(ForbiddenException);
    });

    it('refuses an account with no platform role and no membership', async () => {
        requireRole({ role: AccountRole.OrganizationMember });

        await expect(guard.canActivate(buildContext({ account: { id: 'acc-1', role: null } }))).rejects.toThrow(
            ForbiddenException
        );
    });

    it('lets a member of any organization through a route that names none', async () => {
        requireRole({ role: Object.values(AccountRole) });
        membershipRepository.exists.mockResolvedValue(true);

        await expect(guard.canActivate(buildContext({ account: { id: 'acc-1', role: null } }))).resolves.toBe(true);
        expect(membershipRepository.exists).toHaveBeenCalledWith({
            where: {
                account: { id: 'acc-1' },
                role: In([AccountRole.OrganizationAdmin, AccountRole.OrganizationMember])
            }
        });
    });

    describe('on a route for one organization', () => {
        const requirement = {
            resourceParam: 'organizationID',
            role: [AccountRole.OrganizationAdmin, AccountRole.PlatformAdmin]
        };
        const customer = { id: 'acc-1', role: null };

        it('asks only for the role held in that organization', async () => {
            requireRole(requirement);
            membershipRepository.exists.mockResolvedValue(true);

            await expect(
                guard.canActivate(buildContext({ account: customer, params: { organizationID: 'org-1' } }))
            ).resolves.toBe(true);
            expect(membershipRepository.exists).toHaveBeenCalledWith({
                where: {
                    account: { id: 'acc-1' },
                    organization: { id: 'org-1' },
                    role: In([AccountRole.OrganizationAdmin])
                }
            });
        });

        it('refuses an account without that role there, whatever it holds elsewhere', async () => {
            requireRole(requirement);

            await expect(
                guard.canActivate(buildContext({ account: customer, params: { organizationID: 'org-2' } }))
            ).rejects.toThrow(ForbiddenException);
        });

        it('lets a platform role through without checking membership', async () => {
            requireRole(requirement);

            await expect(
                guard.canActivate(
                    buildContext({
                        account: { id: 'acc-1', role: AccountRole.PlatformAdmin },
                        params: { organizationID: 'org-1' }
                    })
                )
            ).resolves.toBe(true);
            expect(membershipRepository.exists).not.toHaveBeenCalled();
        });

        it('refuses a customer when the route has no organization ID', async () => {
            requireRole(requirement);

            await expect(guard.canActivate(buildContext({ account: customer }))).rejects.toThrow(ForbiddenException);
            expect(membershipRepository.exists).not.toHaveBeenCalled();
        });
    });

    describe('a deactivated organization', () => {
        const request = (method: string) => ({
            account: { id: 'acc-1', role: null },
            method,
            params: { organizationID: 'org-1' }
        });

        beforeEach(() => {
            requireRole({ role: AccountRole.OrganizationAdmin, resourceParam: 'organizationID' });
            /** The account holds the role, but the organization isn't active. */
            membershipRepository.exists.mockImplementation(({ where }) =>
                Promise.resolve(where.organization.isActive !== true)
            );
        });

        it('can still be read', async () => {
            await expect(guard.canActivate(buildContext(request('GET')))).resolves.toBe(true);
        });

        it.each(['DELETE', 'PATCH', 'POST'])('refuses its own admin a %s', async (method) => {
            await expect(guard.canActivate(buildContext(request(method)))).rejects.toThrow(
                new ForbiddenException(deactivatedOrganizationMessage)
            );
        });

        it('can still be changed by a platform admin', async () => {
            requireRole({ role: AccountRole.PlatformAdmin, resourceParam: 'organizationID' });

            await expect(
                guard.canActivate(
                    buildContext({ ...request('PATCH'), account: { id: 'acc-1', role: AccountRole.PlatformAdmin } })
                )
            ).resolves.toBe(true);
        });
    });
});
