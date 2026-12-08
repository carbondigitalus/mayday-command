// Core Modules
import { readFileSync } from 'fs';
import { join } from 'path';

// NPM Modules
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, OpenAPIObject, OperationObject, SchemaObject, SwaggerModule } from '@nestjs/swagger';

/** The HTTP methods an OpenAPI path item can hold an operation for. */
const operationMethods = ['delete', 'get', 'head', 'options', 'patch', 'post', 'put', 'trace'] as const;

/** The media type every JSON response is documented under. */
const jsonMediaType = 'application/json';

/** Where the interactive docs are served. The JSON document is served beside it, at {@link docsJSONPath}. */
const docsPath = 'docs';

/** Where the raw OpenAPI document is served. */
const docsJSONPath = 'docs-json';

/** Whether `schema` is already the `{ data }` wrapper, so wrapping twice does nothing. */
function isWrapped(schema: SchemaObject | { $ref: string }): boolean {
    return !('$ref' in schema) && schema.type === 'object' && Object.keys(schema.properties ?? {}).join() === 'data';
}

/** Wraps the JSON body of every success response of `operation` in `{ data }`, with `data` required. A success
 * response that documents no body gets an optional `data` of any shape: a route that returns nothing sends `{}`.
 * Responses without a body by design (204) and every error response are left as they are. */
function wrapOperation(operation: OperationObject): void {
    Object.entries(operation.responses).forEach(([status, response]) => {
        if (!/^2\d\d$/.test(status) || status === '204' || !response || '$ref' in response) {
            return;
        }

        const schema = response.content?.[jsonMediaType]?.schema;

        if (schema && isWrapped(schema)) {
            return;
        }

        response.content = {
            ...response.content,
            [jsonMediaType]: {
                ...response.content?.[jsonMediaType],
                schema: schema
                    ? { properties: { data: schema }, required: ['data'], type: 'object' }
                    : { properties: { data: {} }, type: 'object' }
            }
        };
    });
}

/** Rewrites every success response in `document` as the API really sends it: the global `DataResponse` interceptor
 * wraps whatever a route returns as `{ data }`. Doing it once here keeps the routes free of a wrapper decorator.
 * Changes `document` in place and returns it. */
export function wrapDataResponses(document: OpenAPIObject): OpenAPIObject {
    Object.values(document.paths).forEach((pathItem) => {
        operationMethods.forEach((method) => {
            const operation = pathItem[method];

            if (operation) {
                wrapOperation(operation);
            }
        });
    });

    return document;
}

/** The OpenAPI document for the routes `app` serves, with every success response wrapped in `{ data }`. The login
 * cookie, named by `COOKIE_NAME`, is its one security scheme (`cookie`). */
export function buildDocument(app: NestExpressApplication): OpenAPIObject {
    const { version } = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')) as {
        version: string;
    };

    const config = new DocumentBuilder()
        .setTitle('Mayday Command API')
        .setDescription(
            'The Mayday Command help desk API. Sign in with `POST /account/login`: the session is an httpOnly cookie, ' +
                'so the docs send it with every request. Every success response is wrapped as `{ "data": … }`; errors ' +
                'are not.'
        )
        .setVersion(version)
        .addCookieAuth(process.env.COOKIE_NAME, {
            description:
                "The httpOnly session cookie that `POST /account/login` sets. Its name is the install's `COOKIE_NAME` setting.",
            type: 'apiKey'
        })
        .build();

    return wrapDataResponses(SwaggerModule.createDocument(app, config));
}

/** Serves the interactive docs at `/docs` and the raw OpenAPI document at `/docs-json`. `main.ts` calls it only in
 * development. */
export default function configureDocs(app: NestExpressApplication): void {
    SwaggerModule.setup(docsPath, app, buildDocument(app), { jsonDocumentUrl: docsJSONPath, raw: ['json'] });
}
