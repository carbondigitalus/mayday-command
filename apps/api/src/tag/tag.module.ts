// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import TagController from './tag.controller';
import TagService from './tag.service';
import Account from 'src/database/account.entity';
import Tag from 'src/database/tag.entity';

/** Wires up tags. The account repository is registered for `RolesGuard`. */
@Module({
    controllers: [TagController],
    exports: [TagService, TypeOrmModule],
    imports: [TypeOrmModule.forFeature([Account, Tag])],
    providers: [TagService]
})
export default class TagModule {}
