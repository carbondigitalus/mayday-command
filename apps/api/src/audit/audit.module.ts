// NPM Modules
import { Module } from '@nestjs/common';

// Custom Modules
import AuditService from './audit.service';

/** The audit history. It has no routes: other modules import it to record events. It registers no repository, since
 * {@link AuditService} writes with its caller's transaction. */
@Module({
    exports: [AuditService],
    providers: [AuditService]
})
export default class AuditModule {}
