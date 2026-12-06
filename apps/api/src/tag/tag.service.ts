// NPM Modules
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Custom Modules
import TagCreateDTO from './dto/create.dto';
import TagUpdateDTO from './dto/update.dto';
import Tag from 'src/database/tag.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';

/** Tags: staff-only labels for filtering tickets. Any platform admin or agent manages them. */
@Injectable()
export default class TagService {
    /** The tag repository, plus the logger. */
    constructor(
        @InjectRepository(Tag)
        private tagRepository: Repository<Tag>,
        private logger: LoggerService
    ) {}

    /** Creates a tag. A `slug` already in use is refused by the database's unique constraint, which the global TypeORM
     * filter answers with a 409. */
    async create(data: TagCreateDTO) {
        const logContext = 'TagService-create';

        const tag = await this.tagRepository.save(this.tagRepository.create({ label: data.label, slug: data.slug }));

        this.logger.debug(`Tag created successfully: ${tag.slug} (ID: ${tag.id})`, logContext);

        return tag;
    }

    /** Deletes the tag for good. The database removes its rows from the ticket join table, so it drops off every
     * ticket; ticket history keeps its slug.
     * @throws NotFoundException when the tag doesn't exist. */
    async delete(id: string) {
        const logContext = 'TagService-delete';

        const tag = await this.findOrFail(id, logContext);

        await this.tagRepository.delete(id);

        this.logger.debug(`Tag deleted successfully: ${tag.slug} (ID: ${id})`, logContext);

        return { status: 'success' };
    }

    /** Every tag, ordered by label, each with how many tickets have it. */
    async readAll() {
        const logContext = 'TagService-readAll';

        const tagList = await this.tagRepository.find({ order: { label: 'ASC' } });

        const ticketCounts = await this.countTickets();

        this.logger.debug(`Retrieved ${tagList.length} tag(s)`, logContext);

        return tagList.map((tag) => ({ ...tag, ticketCount: ticketCounts.get(tag.id) ?? 0 }));
    }

    /** One tag, with how many tickets have it.
     * @throws NotFoundException when the tag doesn't exist. */
    async readOne(id: string) {
        const logContext = 'TagService-readOne';

        const tag = await this.findOrFail(id, logContext);
        const ticketCounts = await this.countTickets(id);

        this.logger.debug(`Tag retrieved successfully: ${tag.slug} (ID: ${id})`, logContext);

        return { ...tag, ticketCount: ticketCounts.get(id) ?? 0 };
    }

    /** Updates the tag's slug or label.
     * @throws NotFoundException when the tag doesn't exist. */
    async update(id: string, data: TagUpdateDTO) {
        const logContext = 'TagService-update';

        const updatedTag = await this.tagRepository.preload({ ...data, id });

        if (!updatedTag) {
            this.logger.warn(`Tag update failed: Tag not found for ID: ${id}`, logContext);
            throw new NotFoundException('Tag not found.');
        }

        const result = await this.tagRepository.save(updatedTag);

        this.logger.debug(`Tag updated successfully: ${id}`, logContext);

        return result;
    }

    /** How many tickets have each tag, or only the tag with `tagID`, keyed by tag ID. One grouped query over the
     * ticket join table, so no ticket is loaded. A tag on no ticket has no entry. */
    private async countTickets(tagID?: string) {
        const query = this.tagRepository.manager
            .createQueryBuilder(Ticket, 'ticket')
            .innerJoin('ticket.tagList', 'tag')
            .select('tag.id', 'tagID')
            .addSelect('COUNT(*)', 'ticketCount')
            .groupBy('tag.id');

        if (tagID) {
            query.where('tag.id = :tagID', { tagID });
        }

        /** Postgres returns a count as a string. */
        const rowList = await query.getRawMany<{ tagID: string; ticketCount: string }>();

        return new Map(rowList.map((row) => [row.tagID, Number(row.ticketCount)]));
    }

    /** The tag with `id`.
     * @throws NotFoundException when it doesn't exist. */
    private async findOrFail(id: string, logContext: string) {
        const tag = await this.tagRepository.findOne({ where: { id } });

        if (!tag) {
            this.logger.warn(`Tag not found with ID: ${id}`, logContext);
            throw new NotFoundException('Tag not found.');
        }

        return tag;
    }
}
