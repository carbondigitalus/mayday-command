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

    it('takes the client IP from two proxies back, ignoring a spoofed leading entry', async () => {
        const response = await request(app.getHttpServer())
            .get('/probe')
            .set('X-Forwarded-For', '203.0.113.9, 198.51.100.7, 192.0.2.1');

        expect(response.body.data.ip).toBe('198.51.100.7');
    });
});
