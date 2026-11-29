// NPM Modules
import { Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';

// Shared Modules
import { staffAccessRoles } from '@mayday-command/utils/constants/roles.constants';

// Custom Modules
import MessageQueueService from './mq.service';
import RequiresRole from 'src/utils/decorators/RequiresRole.decorator';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

/** Route /message-queue */
@UseGuards(JWTAccessTokenGuard, RolesGuard)
@Controller('message-queue')
export default class MessageQueueController {
    constructor(private messageQueueService: MessageQueueService) {}

    /** `GET /message-queue/failed-jobs`: every failed email job, summarized without its data. Platform admin only. */
    @RequiresRole(staffAccessRoles)
    @Get('failed-jobs')
    getFailedJobs() {
        return this.messageQueueService.getFailedJobs();
    }

    /** `GET /message-queue/stats`: how many email jobs are in each state. Platform admin only. */
    @RequiresRole(staffAccessRoles)
    @Get('stats')
    getQueueStats() {
        return this.messageQueueService.getQueueStats();
    }

    /** `DELETE /message-queue/failed-jobs`: removes every failed email job now. Platform admin only. */
    @RequiresRole(staffAccessRoles)
    @Delete('failed-jobs')
    removeAllFailedJobs() {
        return this.messageQueueService.removeAllFailedJobs();
    }

    /** `DELETE /message-queue/jobs/:jobID`: removes one job, unless a worker is running it. Platform admin only. */
    @RequiresRole(staffAccessRoles)
    @Delete('jobs/:jobID')
    removeJob(@Param('jobID') jobID: string) {
        return this.messageQueueService.removeJob(jobID);
    }

    /** `POST /message-queue/retry-all`: retries every failed email job. Platform admin only. */
    @RequiresRole(staffAccessRoles)
    @Post('retry-all')
    retryAllFailedJobs() {
        return this.messageQueueService.retryAllFailedJobs();
    }

    /** `POST /message-queue/retry/:jobID`: retries one failed job. Platform admin only. */
    @RequiresRole(staffAccessRoles)
    @Post('retry/:jobID')
    retryFailedJob(@Param('jobID') jobID: string) {
        return this.messageQueueService.retryFailedJob(jobID);
    }
}
