// Core Modules
import { readFileSync } from 'fs';
import { join } from 'path';

// NPM Modules
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { OpenAPIObject, OperationObject, ReferenceObject, ResponseObject } from '@nestjs/swagger';
import { instanceToPlain } from 'class-transformer';
import { getMetadataArgsStorage } from 'typeorm';

// Custom Modules
import { buildDocument } from 'src/app.docs';
import AppModule from 'src/app.module';
import Account from 'src/database/account.entity';
import Asset from 'src/database/asset.entity';

/** The HTTP methods an OpenAPI path item can hold an operation for. */
const operationMethods = ['delete', 'get', 'head', 'options', 'patch', 'post', 'put', 'trace'] as const;

/** The committed document, as `npm run docs:generate` last wrote it. */
const committed: OpenAPIObject = JSON.parse(readFileSync(join(__dirname, '..', '..', 'docs', 'openapi.json'), 'utf8'));

/** Every operation in `document`, named by its method and path, such as `GET /ticket/{ticketID}`. */
function operationsOf(document: OpenAPIObject): Map<string, OperationObject> {
    const operations = new Map<string, OperationObject>();

    Object.entries(document.paths).forEach(([path, pathItem]) => {
        operationMethods.forEach((method) => {
            const operation = pathItem[method];

            if (operation) {
                operations.set(`${method.toUpperCase()} ${path}`, operation);
            }
        });
    });

    return operations;
}

/** The names of the properties the committed document gives the schema `name`, or none when it has no such schema. */
function propertiesOf(name: string): string[] {
    const schema = committed.components.schemas[name];

    return schema && !('$ref' in schema) ? Object.keys(schema.properties ?? {}) : [];
}

/** Whether `response` documents a JSON body with a `data` property. */
function holdsData(response: ResponseObject | ReferenceObject | undefined): boolean {
    if (!response || '$ref' in response) {
        return false;
    }

    const schema = response.content?.['application/json']?.schema;

    return !!schema && !('$ref' in schema) && !!schema.properties && 'data' in schema.properties;
}

/** The columns of `Entity` that the serializer leaves out of a response: every column set, then whichever isn't in
 * the output. */
function excludedColumns(Entity: new () => object): string[] {
    const columns = getMetadataArgsStorage()
        .filterColumns(Entity)
        .map(({ propertyName }) => propertyName);
    const instance = Object.assign(new Entity(), Object.fromEntries(columns.map((column) => [column, 'value'])));
    const shown = Object.keys(instanceToPlain(instance));

    return columns.filter((column) => !shown.includes(column));
}

describe('docs/openapi.json', () => {
    const originalCookieName = process.env.COOKIE_NAME;
    let current: OpenAPIObject;

    /** The document of the routes as the code has them today. Jest doesn't run the Nest Swagger plugin, so it holds
     * every route but none of the plugin's types: it can say which routes exist, not what they look like. */
    beforeAll(async () => {
        process.env.COOKIE_NAME = 'COOKIE_NAME';

        const app = await NestFactory.create<NestExpressApplication>(AppModule, {
            abortOnError: false,
            logger: false,
            preview: true
        });

        current = buildDocument(app);

        await app.close();
    }, 60000);

    afterAll(() => {
        process.env.COOKIE_NAME = originalCookieName;
    });

    it('has every route of the API and no other, so run `npm run docs:generate` after changing a route', () => {
        const routes = [...operationsOf(current).keys()].sort();

        expect(routes.length).toBeGreaterThan(0);
        expect([...operationsOf(committed).keys()].sort()).toEqual(routes);
    });

    it('gives every operation a tag', () => {
        const untagged = [...operationsOf(committed)]
            .filter(([, operation]) => !operation.tags?.length)
            .map(([name]) => name);

        expect(untagged).toEqual([]);
    });

    it('defines the login cookie as its one security scheme', () => {
        expect(committed.components.securitySchemes).toEqual({
            cookie: {
                description: expect.stringContaining('COOKIE_NAME'),
                in: 'cookie',
                name: 'COOKIE_NAME',
                type: 'apiKey'
            }
        });
    });

    it('wraps the body of every success response in data', () => {
        const unwrapped = [...operationsOf(committed)].flatMap(([name, operation]) =>
            Object.entries(operation.responses)
                .filter(([status]) => /^2\d\d$/.test(status))
                .filter(([, response]) => !holdsData(response))
                .map(([status]) => `${name} ${status}`)
        );

        expect(unwrapped).toEqual([]);
    });

    it.each([
        ['Account', Account],
        ['Asset', Asset]
    ])('leaves the columns the serializer excludes out of the %s schema', (name, Entity) => {
        const excluded = excludedColumns(Entity);
        const documented = propertiesOf(name);

        expect(excluded.length).toBeGreaterThan(0);
        expect(documented.length).toBeGreaterThan(0);
        expect(documented.filter((property) => excluded.includes(property))).toEqual([]);
    });

    /** The body of each update route is its DTO minus every field the API drops, so each lists only the fields a
     * request can really change. The pipe's whitelist drops any property without a validator. */
    it.each([
        ['DepartmentUpdateDTO', ['code', 'isActive', 'name']],
        ['OrganizationUpdateDTO', ['name']],
        ['TagUpdateDTO', ['label', 'slug']]
    ])('documents only the fields %s accepts', (name, fields) => {
        expect(propertiesOf(name).sort()).toEqual(fields);
    });

    it('refers only to schemas it defines', () => {
        const references = new Set<string>();

        JSON.stringify(committed, (key, value: unknown) => {
            if (key === '$ref' && typeof value === 'string') {
                references.add(value);
            }

            return value;
        });

        const missing = [...references].filter(
            (reference) => !(reference.replace('#/components/schemas/', '') in committed.components.schemas)
        );

        expect(references.size).toBeGreaterThan(0);
        expect(missing).toEqual([]);
    });
});
