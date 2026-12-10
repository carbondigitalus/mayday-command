// NPM Modules
import { DataSource } from 'typeorm';
import { PostgresQueryRunner } from 'typeorm/driver/postgres/PostgresQueryRunner';

// Custom Modules
import serializeSchemaLoading, { SchemaLoader } from 'src/utils/helpers/serializeSchemaLoading';

/** What the fake database answers: one table with two enum columns, which is enough to make TypeORM overlap. */
function answer(sql: string): object[] {
    if (sql.includes('current_schema()')) {
        return [{ current_schema: 'public' }];
    }

    if (sql.includes('current_database()')) {
        return [{ current_database: 'mayday' }];
    }

    if (sql.includes('obj_description')) {
        return [{ table_name: 'ticket', table_schema: 'public' }];
    }

    if (sql.startsWith('SELECT columns.*')) {
        return ['priority', 'status'].map((name) => ({
            column_name: name,
            data_type: 'USER-DEFINED',
            is_nullable: 'NO',
            regtype: `ticket_${name}_enum`,
            table_name: 'ticket',
            table_schema: 'public'
        }));
    }

    if (sql.startsWith('SELECT "udt_schema"')) {
        return [{ udt_name: 'ticket_status_enum', udt_schema: 'public' }];
    }

    if (sql.includes('"pg_enum"')) {
        return [{ value: 'open' }, { value: 'closed' }];
    }

    return [];
}

/** A real TypeORM query runner that never connects: `query` is replaced, and counts how many run at once. */
function createQueryRunner() {
    const queryRunner = new DataSource({ type: 'postgres' }).createQueryRunner();
    const load = { maxRunning: 0, running: 0 };

    jest.spyOn(queryRunner, 'query').mockImplementation(async (sql: string) => {
        load.maxRunning = Math.max(load.maxRunning, ++load.running);
        await new Promise((resolve) => setImmediate(resolve));
        load.running--;

        return answer(sql);
    });

    return { load, queryRunner: queryRunner as object as SchemaLoader };
}

describe('serializeSchemaLoading', () => {
    it('is still needed: TypeORM overlaps queries on its own', async () => {
        const { load, queryRunner } = createQueryRunner();

        await queryRunner.loadTables();

        expect(load.maxRunning).toBeGreaterThan(1);
    });

    it('runs the queries one at a time and loads the same tables', async () => {
        const unchanged = createQueryRunner();
        const { load, queryRunner } = createQueryRunner();
        serializeSchemaLoading(queryRunner);

        const tables = await queryRunner.loadTables();

        expect(load.maxRunning).toBe(1);
        expect(tables).toEqual(await unchanged.queryRunner.loadTables());
    });

    it('carries on after a failed query, and gives the error to its caller', async () => {
        const loader: SchemaLoader = {
            async loadTables() {
                return Promise.allSettled([this.query('first'), this.query('second')]);
            },
            async query(sql: string) {
                if (sql === 'first') {
                    throw new Error('failed');
                }

                return sql;
            }
        };
        serializeSchemaLoading(loader);

        await expect(loader.loadTables()).resolves.toEqual([
            { reason: new Error('failed'), status: 'rejected' },
            { status: 'fulfilled', value: 'second' }
        ]);
    });

    it("changes TypeORM's Postgres query runner by default", () => {
        const loadTables = Reflect.get(PostgresQueryRunner.prototype, 'loadTables');

        serializeSchemaLoading();

        expect(Reflect.get(PostgresQueryRunner.prototype, 'loadTables')).not.toBe(loadTables);
    });
});
