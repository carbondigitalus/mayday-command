// NPM Modules
import { Module } from '@nestjs/common';

// Custom Modules
import MembershipCopyService from './membership-copy.service';

/** Copies v0.1.0 memberships into the membership table at startup. */
@Module({
    providers: [MembershipCopyService]
})
export default class MembershipModule {}
