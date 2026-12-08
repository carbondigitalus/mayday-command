// Core Modules
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

// NPM Modules
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';

// Custom Modules
import { buildDocument } from './app.docs';
import AppModule from './app.module';

/** Where the generated document is written, and committed: `apps/api/docs/openapi.json`. */
const documentPath = join(__dirname, '..', 'docs', 'openapi.json');

/** Writes the OpenAPI document of every route to {@link documentPath}, for anyone who wants to read the API without
 * running it. Run it with `npm run docs:generate`, which builds first: the document's descriptions and types come from
 * the Nest Swagger plugin, which only runs in a build.
 *
 * The app is created in preview mode, which maps the routes without creating any provider, so it needs no database,
 * queue or env file. The cookie name is a placeholder, since it is each install's `COOKIE_NAME` setting. */
async function generate(): Promise<void> {
    process.env.COOKIE_NAME = 'COOKIE_NAME';

    const app = await NestFactory.create<NestExpressApplication>(AppModule, {
        abortOnError: false,
        logger: false,
        preview: true
    });

    mkdirSync(dirname(documentPath), { recursive: true });
    writeFileSync(documentPath, `${JSON.stringify(buildDocument(app), null, 4)}\n`);

    await app.close();
}

generate().catch((error: Error) => {
    throw new Error(`docs generation error: ${error}`);
});
