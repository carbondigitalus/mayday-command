// NPM Modules
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Custom Modules
import AssetsController from './assets.controller';
import AssetsService from './assets.service';
import StorageService from './storage.service';
import Account from 'src/database/account.entity';
import Asset from 'src/database/asset.entity';
import Membership from 'src/database/membership.entity';
import Organization from 'src/database/organization.entity';
import TicketMessage from 'src/database/ticket-message.entity';

/** Files people upload: organization logos and ticket attachments. Every file lives in one private,
 * S3-compatible bucket and is served only through short-lived signed links. */
@Module({
    controllers: [AssetsController],
    exports: [AssetsService, StorageService, TypeOrmModule],
    imports: [TypeOrmModule.forFeature([Account, Asset, Membership, Organization, TicketMessage])],
    providers: [AssetsService, StorageService]
})
export default class AssetsModule {}
