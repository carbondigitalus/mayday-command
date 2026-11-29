// NPM Modules
import { Test, TestingModule } from '@nestjs/testing';

// Shared Modules
import { staffAccessRoles } from '@mayday-command/utils/constants/roles.constants';

// Custom Modules
import MessageQueueController from 'src/message-queue/mq.controller';
import MessageQueueService from 'src/message-queue/mq.service';
import requiresRoleKey from 'src/utils/constants/role';
import JWTAccessTokenGuard from 'src/utils/guards/JWTAccessTokenGuard.guard';
import RolesGuard from 'src/utils/guards/RolesGuard.guard';

describe('MessageQueueController', () => {
    let controller: MessageQueueController;
    let service: {
        getFailedJobs: jest.Mock;
        getQueueStats: jest.Mock;
        removeAllFailedJobs: jest.Mock;
        removeJob: jest.Mock;
        retryAllFailedJobs: jest.Mock;
        retryFailedJob: jest.Mock;
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        service = {
            getFailedJobs: jest.fn(),
            getQueueStats: jest.fn(),
            removeAllFailedJobs: jest.fn(),
            removeJob: jest.fn(),
            retryAllFailedJobs: jest.fn(),
            retryFailedJob: jest.fn()
        };

        const module: TestingModule = await Test.createTestingModule({
            controllers: [MessageQueueController],
            providers: [{ provide: MessageQueueService, useValue: service }]
        })
            .overrideGuard(JWTAccessTokenGuard)
            .useValue({ canActivate: () => true })
            .overrideGuard(RolesGuard)
            .useValue({ canActivate: () => true })
            .compile();

        controller = module.get<MessageQueueController>(MessageQueueController);
    });

    describe('getFailedJobs', () => {
        it('delegates to the service', () => {
            service.getFailedJobs.mockReturnValue(['job']);

            const result = controller.getFailedJobs();

            expect(service.getFailedJobs).toHaveBeenCalled();
            expect(result).toEqual(['job']);
        });
    });

    describe('retryFailedJob', () => {
        it('delegates to the service with the job id param', () => {
            service.retryFailedJob.mockReturnValue({ success: true });

            const result = controller.retryFailedJob('job-1');

            expect(service.retryFailedJob).toHaveBeenCalledWith('job-1');
            expect(result).toEqual({ success: true });
        });
    });

    describe('retryAllFailedJobs', () => {
        it('delegates to the service', () => {
            service.retryAllFailedJobs.mockReturnValue({ retriedCount: 3 });

            const result = controller.retryAllFailedJobs();

            expect(service.retryAllFailedJobs).toHaveBeenCalled();
            expect(result).toEqual({ retriedCount: 3 });
        });
    });

    describe('getQueueStats', () => {
        it('delegates to the service', () => {
            service.getQueueStats.mockReturnValue({ waiting: 0 });

            const result = controller.getQueueStats();

            expect(service.getQueueStats).toHaveBeenCalled();
            expect(result).toEqual({ waiting: 0 });
        });
    });

    describe('removeAllFailedJobs', () => {
        it('delegates to the service', () => {
            service.removeAllFailedJobs.mockReturnValue({ removedCount: 2 });

            const result = controller.removeAllFailedJobs();

            expect(service.removeAllFailedJobs).toHaveBeenCalled();
            expect(result).toEqual({ removedCount: 2 });
        });
    });

    describe('removeJob', () => {
        it('delegates to the service with the job id param', () => {
            service.removeJob.mockReturnValue({ success: true });

            const result = controller.removeJob('job-1');

            expect(service.removeJob).toHaveBeenCalledWith('job-1');
            expect(result).toEqual({ success: true });
        });
    });

    /** The queue holds other people's email jobs, so every route, reads included, is staff only. RolesGuard reads the
     * requirement from each handler, so each one has to carry it. */
    describe('access control', () => {
        it.each([
            'getFailedJobs',
            'getQueueStats',
            'removeAllFailedJobs',
            'removeJob',
            'retryAllFailedJobs',
            'retryFailedJob'
        ] as const)('restricts %s to staff roles', (handler) => {
            const requirement = Reflect.getMetadata(requiresRoleKey, MessageQueueController.prototype[handler]);

            expect(requirement).toEqual({ role: staffAccessRoles, resourceParam: undefined });
        });
    });
});
