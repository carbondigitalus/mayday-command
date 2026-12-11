// NPM Modules
import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

// Shared Modules
import { organizationRoles } from '@mayday-command/utils/constants/roles.constants';
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import LoggerService from 'src/logger/logger.service';

/** The join table that held memberships up to v0.1.0, when an account had one role for all its organizations. */
export const legacyMembershipTable = 'account_organization_list_organization';

/** What {@link legacyMembershipTable} is renamed to once copied, so it's kept but never copied again. */
export const copiedMembershipTable = `${legacyMembershipTable}_copied`;

/** Postgres advisory lock key held for the length of the copy, so two instances starting together can't both do it.
 * Any fixed number works; it only has to be the same for every instance. */
const membershipCopyLockKey = 4_031_999;

/** Moves an install from v0.1.0's memberships to {@link Membership} rows, once, at startup. */
@Injectable()
export default class MembershipCopyService implements OnApplicationBootstrap {
    /** The database connection and the logger. */
    constructor(
        @InjectDataSource()
        private dataSource: DataSource,
        private logger: LoggerService
    ) {}

    /** When {@link legacyMembershipTable} exists, copies each of its rows to a membership holding the role the account
     * had (member for anyone who wasn't an organization admin), clears organization roles from accounts, which now
     * hold platform roles only, and renames the table. All in one transaction: a failure changes nothing and stops
     * the app from starting. Removing the table's name is what keeps a restart from restoring removed members. */
    async onApplicationBootstrap() {
        await this.dataSource.transaction(async (manager) => {
            await manager.query('SELECT pg_advisory_xact_lock($1)', [membershipCopyLockKey]);

            if (!(await manager.queryRunner.hasTable(legacyMembershipTable))) {
                return;
            }

            await manager.query(
                `INSERT INTO "membership" ("accountId", "organizationId", "role")
                SELECT "legacy"."accountId", "legacy"."organizationId",
                    CASE WHEN "account"."role"::text = $1 THEN $1 ELSE $2 END::"membership_role_enum"
                FROM "${legacyMembershipTable}" "legacy"
                JOIN "account" ON "account"."id" = "legacy"."accountId"
                ON CONFLICT DO NOTHING`,
                [AccountRole.OrganizationAdmin, AccountRole.OrganizationMember]
            );
            await manager.query('UPDATE "account" SET "role" = NULL WHERE "role"::text = ANY($1)', [organizationRoles]);
            await manager.query(`ALTER TABLE "${legacyMembershipTable}" RENAME TO "${copiedMembershipTable}"`);

            this.logger.log(
                `Memberships copied from ${legacyMembershipTable}, now ${copiedMembershipTable}`,
                'MembershipCopyService-onApplicationBootstrap'
            );
        });
    }
}
