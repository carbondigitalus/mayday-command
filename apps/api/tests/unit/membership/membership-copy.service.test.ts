// NPM Modules
import { getDataSourceToken } from '@nestjs/typeorm';
import { Test, TestingModule } from '@nestjs/testing';

// Custom Modules
import LoggerService from 'src/logger/logger.service';
import MembershipCopyService from 'src/membership/membership-copy.service';

describe('MembershipCopyService', () => {
    let service: MembershipCopyService;
    let manager: { query: jest.Mock; queryRunner: { hasTable: jest.Mock } };
    let logger: { log: jest.Mock };

    /** Every statement the copy sent, in order. */
    const statements = () => manager.query.mock.calls.map(([statement]: [string]) => statement);

    beforeEach(async () => {
        manager = { query: jest.fn(), queryRunner: { hasTable: jest.fn().mockResolvedValue(true) } };
        logger = { log: jest.fn() };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                MembershipCopyService,
                {
                    provide: getDataSourceToken(),
                    useValue: { transaction: (work: (transactionManager: typeof manager) => unknown) => work(manager) }
                },
                { provide: LoggerService, useValue: logger }
            ]
        }).compile();

        service = module.get(MembershipCopyService);
    });

    it('locks, copies the memberships, clears organization roles, then renames the old table', async () => {
        await service.onApplicationBootstrap();

        expect(manager.queryRunner.hasTable).toHaveBeenCalledWith('account_organization_list_organization');
        expect(statements()).toEqual([
            expect.stringContaining('pg_advisory_xact_lock'),
            expect.stringContaining('INSERT INTO "membership"'),
            expect.stringContaining('UPDATE "account" SET "role" = NULL'),
            expect.stringContaining('RENAME TO "account_organization_list_organization_copied"')
        ]);
        expect(logger.log).toHaveBeenCalled();
    });

    it('does nothing once the old table is gone, so a restart cannot restore removed members', async () => {
        manager.queryRunner.hasTable.mockResolvedValue(false);

        await service.onApplicationBootstrap();

        expect(statements()).toEqual([expect.stringContaining('pg_advisory_xact_lock')]);
        expect(logger.log).not.toHaveBeenCalled();
    });
});
