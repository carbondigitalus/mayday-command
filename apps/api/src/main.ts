// Core Modules
import { join } from 'path';

// NPM Modules
import { LogLevel } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { config as checkEnvironment } from 'dotenv-safe';

// Custom Modules
import configureDocs from './app.docs';
import AppModule from './app.module';
import configureApp from './app.setup';

/** The log levels printed: production leaves out `debug` and `verbose`, so detailed logs stay in development. Applies
 * to `LoggerService` too, since it extends Nest's `Logger`. */
const logLevels: LogLevel[] =
    process.env.NODE_ENV === 'production' ? ['error', 'warn', 'log'] : ['error', 'warn', 'log', 'debug', 'verbose'];

async function bootstrap() {
    /** Stops the API, naming every variable, when one that `.env.example` lists is missing from the environment. The
     * environment file is optional, since a host such as Railway sets the variables itself. An empty value counts as
     * set, because some variables are blank on purpose, such as a password for a local service. */
    checkEnvironment({ allowEmptyValues: true, example: '.env.example', path: `.env.${process.env.NODE_ENV}` });
    const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: logLevels });
    app.setBaseViewsDir(join(__dirname, '..', 'views'));
    app.setViewEngine('pug');
    // setup cors on subdomain
    /** `COOKIE_DOMAIN` with any leading dot dropped and its dots escaped, so it matches only literally. */
    const cookieDomain = process.env.COOKIE_DOMAIN.replace(/^\./, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    app.enableCors({
        origin: [
            new RegExp(`^https:\\/\\/([a-z0-9-]+\\.)*${cookieDomain}$`),
            /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/
        ],
        credentials: true,
        // so the SSO can show how long a throttled client has to wait; browsers hide it from scripts otherwise
        exposedHeaders: ['Retry-After']
    });
    // validation, url prefix, response wrapper and cookie parsing
    configureApp(app);
    /** The docs are served only by `start:dev` and `start:debug`, which set `NODE_ENV` to development. */
    if (process.env.NODE_ENV === 'development') {
        configureDocs(app);
    }
    // listen on express app port
    await app.listen(process.env.PORT || 3000);
}
// start app
bootstrap().catch((error: Error) => {
    throw new Error(`bootstrap error: ${error}`);
});
