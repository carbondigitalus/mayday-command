// NPM Modules
import { Controller, Get, Post } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ApiCreatedResponse, ApiOkResponse, OpenAPIObject, OperationObject } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import request from 'supertest';

// Custom Modules
import configureDocs, { buildDocument, wrapDataResponses } from 'src/app.docs';

/** What `GET /probe` documents and returns. */
class ProbeDTO {
    name: string;
}

/** Two routes with documented bodies and one without. */
@Controller('probe')
class ProbeController {
    @ApiOkResponse({ type: ProbeDTO })
    @Get()
    read() {
        return { name: 'probe' };
    }

    @ApiCreatedResponse({ type: [ProbeDTO] })
    @Post()
    create() {
        return [{ name: 'probe' }];
    }

    @Get('bare')
    readBare() {
        return { name: 'probe' };
    }
}

/** The JSON body of a response with `schema`. */
const jsonBody = (schema: object) => ({ content: { 'application/json': { schema } }, description: '' });

/** The same body inside the `{ data }` wrapper. `data` is required unless the body had no documented shape. */
const wrappedBody = (data: object) => jsonBody({ properties: { data }, required: ['data'], type: 'object' });

/** The wrapper for a response that documented no body: `data` may be missing, as when a route returns nothing. */
const wrappedUnknownBody = () => jsonBody({ properties: { data: {} }, type: 'object' });

/** A document holding one `GET /thing` operation with `responses`. */
function documentWith(responses: OperationObject['responses']): OpenAPIObject {
    return {
        info: { title: 'Test', version: '0.0.0' },
        openapi: '3.0.0',
        paths: { '/thing': { get: { responses } } }
    };
}

describe('wrapDataResponses', () => {
    it('wraps a success response body in data', () => {
        const document = wrapDataResponses(documentWith({ '200': jsonBody({ $ref: '#/Thing' }) }));

        expect(document.paths['/thing'].get.responses['200']).toEqual(wrappedBody({ $ref: '#/Thing' }));
    });

    it('wraps an array body as one data value', () => {
        const array = { items: { $ref: '#/Thing' }, type: 'array' };
        const document = wrapDataResponses(documentWith({ '201': jsonBody(array) }));

        expect(document.paths['/thing'].get.responses['201']).toEqual(wrappedBody(array));
    });

    it('gives a success response with no documented body an optional data value of any shape', () => {
        const document = wrapDataResponses(documentWith({ '200': { description: 'Kept' } }));

        expect(document.paths['/thing'].get.responses['200']).toEqual({
            ...wrappedUnknownBody(),
            description: 'Kept'
        });
    });

    it('keeps the other media types of a response', () => {
        const document = wrapDataResponses(
            documentWith({ '200': { content: { 'text/plain': { schema: { type: 'string' } } }, description: '' } })
        );

        expect(document.paths['/thing'].get.responses['200']).toMatchObject({
            content: { 'text/plain': { schema: { type: 'string' } } }
        });
    });

    it('leaves 204 and error responses unwrapped', () => {
        const error = jsonBody({ $ref: '#/Error' });
        const document = wrapDataResponses(documentWith({ '204': { description: '' }, '400': error, '404': error }));

        expect(document.paths['/thing'].get.responses).toEqual({
            '204': { description: '' },
            '400': error,
            '404': error
        });
    });

    it('leaves a referenced response alone', () => {
        const document = wrapDataResponses(documentWith({ '200': { $ref: '#/components/responses/Thing' } }));

        expect(document.paths['/thing'].get.responses['200']).toEqual({ $ref: '#/components/responses/Thing' });
    });

    it('does not wrap a body twice', () => {
        const document = documentWith({ '200': jsonBody({ $ref: '#/Thing' }) });

        wrapDataResponses(document);
        wrapDataResponses(document);

        expect(document.paths['/thing'].get.responses['200']).toEqual(wrappedBody({ $ref: '#/Thing' }));
    });

    it('does not wrap a response with no documented body twice', () => {
        const document = documentWith({ '200': { description: '' } });

        wrapDataResponses(document);
        wrapDataResponses(document);

        expect(document.paths['/thing'].get.responses['200']).toEqual(wrappedUnknownBody());
    });

    it('wraps every method of every path and skips path items that have no operation', () => {
        const document: OpenAPIObject = {
            info: { title: 'Test', version: '0.0.0' },
            openapi: '3.0.0',
            paths: {
                '/a': { post: { responses: { '201': { description: '' } } }, summary: 'No GET here' },
                '/b': {
                    delete: { responses: { '200': { description: '' } } },
                    patch: { responses: { '200': { description: '' } } }
                }
            }
        };

        wrapDataResponses(document);

        expect(document.paths['/a'].post.responses['201']).toEqual(wrappedUnknownBody());
        expect(document.paths['/b'].delete.responses['200']).toEqual(wrappedUnknownBody());
        expect(document.paths['/b'].patch.responses['200']).toEqual(wrappedUnknownBody());
        expect(document.paths['/a'].summary).toBe('No GET here');
    });
});

describe('configureDocs', () => {
    const originalCookieName = process.env.COOKIE_NAME;
    let app: NestExpressApplication;

    beforeAll(async () => {
        process.env.COOKIE_NAME = 'probe-cookie';

        const moduleRef = await Test.createTestingModule({ controllers: [ProbeController] }).compile();

        app = moduleRef.createNestApplication<NestExpressApplication>();
        configureDocs(app);
        await app.init();
    });

    afterAll(async () => {
        process.env.COOKIE_NAME = originalCookieName;
        await app.close();
    });

    it('serves the interactive docs at /docs', async () => {
        const response = await request(app.getHttpServer()).get('/docs');

        expect(response.status).toBe(200);
        expect(response.headers['content-type']).toContain('text/html');
    });

    it('serves the OpenAPI document at /docs-json', async () => {
        const response = await request(app.getHttpServer()).get('/docs-json');

        expect(response.status).toBe(200);
        expect(Object.keys(response.body.paths).sort()).toEqual(['/probe', '/probe/bare']);
    });

    it('does not serve a YAML copy', async () => {
        const response = await request(app.getHttpServer()).get('/docs-yaml');

        expect(response.status).toBe(404);
    });
});

describe('buildDocument', () => {
    const originalCookieName = process.env.COOKIE_NAME;
    let app: NestExpressApplication;
    let document: OpenAPIObject;

    beforeAll(async () => {
        process.env.COOKIE_NAME = 'probe-cookie';

        const moduleRef = await Test.createTestingModule({ controllers: [ProbeController] }).compile();

        app = moduleRef.createNestApplication<NestExpressApplication>();
        await app.init();
        document = buildDocument(app);
    });

    afterAll(async () => {
        process.env.COOKIE_NAME = originalCookieName;
        await app.close();
    });

    it('names the API and takes the version from the API package', () => {
        expect(document.info.title).toBe('Mayday Command API');
        expect(document.info.version).toMatch(/^\d+\.\d+\.\d+/);
    });

    it('defines the login cookie as the one security scheme', () => {
        expect(document.components.securitySchemes).toEqual({
            cookie: {
                description: expect.stringContaining('COOKIE_NAME'),
                in: 'cookie',
                name: 'probe-cookie',
                type: 'apiKey'
            }
        });
    });

    it('wraps documented, array and undocumented success bodies in data', () => {
        const probe = { $ref: '#/components/schemas/ProbeDTO' };

        expect(document.paths['/probe'].get.responses['200']).toMatchObject(wrappedBody(probe));
        expect(document.paths['/probe'].post.responses['201']).toMatchObject(
            wrappedBody({ items: probe, type: 'array' })
        );
        expect(document.paths['/probe/bare'].get.responses['200']).toMatchObject(wrappedUnknownBody());
    });
});
