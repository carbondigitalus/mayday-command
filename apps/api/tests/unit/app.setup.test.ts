// NPM Modules
import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { IsString } from 'class-validator';
import { Request } from 'express';
import request from 'supertest';

// Custom Modules
import configureApp from 'src/app.setup';
import LoggerService from 'src/logger/logger.service';

process.env.PORTAL_URL = 'https://portal.example.com/';

/** A body with one allowed field. */
class ProbeDTO {
    @IsString()
    name: string;
}

/** Echoes back what the request pipeline handed to the route. */
@Controller('probe')
class ProbeController {
    @Get()
    read(@Req() req: Request) {
        return { cookies: req.cookies, ip: req.ip };
    }

    @Post()
    create(@Body() body: ProbeDTO) {
        return body;
    }
}

describe('configureApp', () => {
    let app: NestExpressApplication;

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            controllers: [ProbeController],
            providers: [LoggerService]
        }).compile();

        app = moduleRef.createNestApplication<NestExpressApplication>({ logger: false });
        configureApp(app);
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it('wraps responses in data and drops body fields the DTO does not declare', async () => {
        const response = await request(app.getHttpServer()).post('/probe').send({ extra: 'dropped', name: 'Jane' });

        expect(response.body).toEqual({ data: { name: 'Jane' } });
    });

    it('rejects a body that fails validation', async () => {
        const response = await request(app.getHttpServer()).post('/probe').send({ name: 1 });

        expect(response.status).toBe(400);
    });

    it('parses cookies', async () => {
        const response = await request(app.getHttpServer()).get('/probe').set('Cookie', 'session=abc');

        expect(response.body.data.cookies).toEqual({ session: 'abc' });
    });

    it('accepts a form posted by the portal', async () => {
        const response = await request(app.getHttpServer())
            .post('/probe')
            .set('Origin', 'https://portal.example.com')
            .set('Sec-Fetch-Site', 'same-site')
            .type('form')
            .send({ name: 'Jane' });

        expect(response.status).toBe(201);
    });

    it.each([
        ['another site', { 'Origin': 'https://evil.example.net', 'Sec-Fetch-Site': 'cross-site' }],
        [
            'a subdomain that is not the portal',
            { 'Origin': 'https://other.example.com', 'Sec-Fetch-Site': 'same-site' }
        ],
        ['another site, from a browser without Sec-Fetch-Site', { Origin: 'https://evil.example.net' }],
        [
            'localhost when the portal is elsewhere',
            { 'Origin': 'http://localhost:3000', 'Sec-Fetch-Site': 'cross-site' }
        ]
    ])('rejects a form posted by %s', async (_source, headers) => {
        const response = await request(app.getHttpServer())
            .post('/probe')
            .set(headers)
            .type('form')
            .send({ name: 'Jane' });

        expect(response.status).toBe(403);
    });

    it('accepts a post to the API from its own origin, as the API docs page sends', async () => {
        const response = await request(app.getHttpServer())
            .post('/probe')
            .set('Sec-Fetch-Site', 'same-origin')
            .send({ name: 'Jane' });

        expect(response.status).toBe(201);
    });

    it('sends the security headers and does not name the framework', async () => {
        const { headers } = await request(app.getHttpServer()).get('/probe');

        expect(headers['content-security-policy']).toContain("default-src 'self'");
        expect(headers['cross-origin-resource-policy']).toBe('same-origin');
        expect(headers['strict-transport-security']).toBe('max-age=31536000; includeSubDomains');
        expect(headers['x-content-type-options']).toBe('nosniff');
        expect(headers['x-powered-by']).toBeUndefined();
    });

    it('takes the client IP from two proxies back, ignoring a spoofed leading entry', async () => {
        const response = await request(app.getHttpServer())
            .get('/probe')
            .set('X-Forwarded-For', '203.0.113.9, 198.51.100.7, 192.0.2.1');

        expect(response.body.data.ip).toBe('198.51.100.7');
    });
});
