// NPM Modules
import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiCreatedResponse, ApiOkResponse, ApiTags, SchemaObject } from '@nestjs/swagger';

// Shared Modules
import { staffAccessRoles } from '@mayday-command/utils/constants/roles.constants';

// Custom Modules
import MessageQueueService from './mq.service';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** What removing or retrying one job answers: which job, and that it worked. */
const jobResultSchema: SchemaObject = {
    properties: { jobID: { type: 'string' }, message: { type: 'string' }, success: { type: 'boolean' } },
    required: ['jobID', 'message', 'success'],
    type: 'object'
};

/** Route /message-queue */
@ApiCookieAuth()
@ApiTags('Message Queue')
@UseGuards(JWTAccessTokenGuard, RolesGuard)
@Controller('message-queue')
export default class MessageQueueController {
    constructor(private messageQueueService: MessageQueueService) {}

    /** `GET /message-queue/failed-jobs`: every failed email job, summarized without its data. Platform admin only. */
    @ApiOkResponse({
        description: 'The failed jobs. The data in a job, which holds its codes and tokens, is never included.',
        schema: {
            items: {
                properties: {
                    attemptsMade: { type: 'integer' },
                    failedReason: { type: 'string' },
                    finishedOn: { description: 'When it last failed, in milliseconds since 1970.', type: 'integer' },
                    id: { type: 'string' },
                    name: { type: 'string' },
                    timestamp: { description: 'When it was queued, in milliseconds since 1970.', type: 'integer' }
                },
                required: ['attemptsMade', 'id', 'name', 'timestamp'],
                type: 'object'
            },
            type: 'array'
        }
    })
    @RequiresRole(staffAccessRoles)
    @Get('failed-jobs')
    getFailedJobs() {
        return this.messageQueueService.getFailedJobs();
    }

    /** `GET /message-queue/stats`: how many email jobs are in each state. Platform admin only. */
    @ApiOkResponse({
        description: 'The number of jobs in each state: waiting, active, completed, failed, delayed and so on.',
        schema: { additionalProperties: { type: 'integer' }, type: 'object' }
    })
    @RequiresRole(staffAccessRoles)
    @Get('stats')
    getQueueStats() {
        return this.messageQueueService.getQueueStats();
    }

    /** `DELETE /message-queue/failed-jobs`: removes every failed email job now. Platform admin only. */
    @ApiOkResponse({
        schema: {
            properties: {
                message: { type: 'string' },
                removedCount: { type: 'integer' },
                success: { type: 'boolean' }
            },
            required: ['message', 'removedCount', 'success'],
            type: 'object'
        }
    })
    @RequiresRole(staffAccessRoles)
    @Delete('failed-jobs')
    removeAllFailedJobs() {
        return this.messageQueueService.removeAllFailedJobs();
    }

    /** `DELETE /message-queue/jobs/:jobID`: removes one job, unless a worker is running it. Platform admin only. */
    @ApiOkResponse({ schema: jobResultSchema })
    @RequiresRole(staffAccessRoles)
    @Delete('jobs/:jobID')
    removeJob(@Param('jobID') jobID: string) {
        return this.messageQueueService.removeJob(jobID);
    }

    /** `POST /message-queue/retry-all`: retries every failed email job. Platform admin only. */
    @ApiCreatedResponse({
        schema: {
            properties: {
                message: { type: 'string' },
                retriedCount: { type: 'integer' },
                success: { type: 'boolean' }
            },
            required: ['message', 'retriedCount', 'success'],
            type: 'object'
        }
    })
    @RequiresRole(staffAccessRoles)
    @Post('retry-all')
    retryAllFailedJobs() {
        return this.messageQueueService.retryAllFailedJobs();
    }

    /** `POST /message-queue/retry/:jobID`: retries one failed job. Platform admin only. */
    @ApiCreatedResponse({ schema: jobResultSchema })
    @RequiresRole(staffAccessRoles)
    @Post('retry/:jobID')
    retryFailedJob(@Param('jobID') jobID: string) {
        return this.messageQueueService.retryFailedJob(jobID);
    }
}
