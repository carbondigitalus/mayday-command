// NPM Modules
import { PostgresQueryRunner } from 'typeorm/driver/postgres/PostgresQueryRunner';

/** The two query runner methods involved. TypeORM declares `loadTables` as protected, so it needs its own type. */
export interface SchemaLoader {
    loadTables: (tableNames?: string[]) => Promise<unknown>;
    query: (query: string, parameters?: unknown[], useStructuredResult?: boolean) => Promise<unknown>;
}

/** Makes TypeORM send one query at a time while it reads the existing tables, which `synchronize` does on every start.
 *
 * TypeORM reads the tables and their columns in parallel on a single connection, so its lookups for enum columns
 * overlap. `pg` deprecates that and drops it in version 9. While `loadTables` runs, this queues each query behind the
 * one before it. Queries made anywhere else are left alone. Remove it once TypeORM stops overlapping them. */
export default function serializeSchemaLoading(queryRunner: object = PostgresQueryRunner.prototype): void {
    const prototype = queryRunner as SchemaLoader;
    const loadTables = prototype.loadTables;

    prototype.loadTables = function (this: SchemaLoader, tableNames?: string[]): Promise<unknown> {
        let previous: Promise<unknown> = Promise.resolve();

        /** A stand-in for this runner with its own queue, so the runner itself is never changed. */
        const serialRunner: SchemaLoader = Object.create(this);

        serialRunner.query = (...args) => {
            const result = previous.then(() => this.query(...args));

            /** A failed query still has to let the next one start. Its caller gets the error from `result`. */
            previous = result.catch((): undefined => undefined);

            return result;
        };

        serialRunner.loadTables = loadTables;

        return serialRunner.loadTables(tableNames);
    };
}
