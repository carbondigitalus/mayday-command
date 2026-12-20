// NPM Modules
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Custom Modules
import TicketTagCreateDTO from './dto/create.dto';
import TicketTagUpdateDTO from './dto/update.dto';
import TicketTag from 'src/database/ticket-tag.entity';
import Ticket from 'src/database/ticket.entity';
import LoggerService from 'src/logger/logger.service';

/** Ticket tags: staff-only labels for filtering tickets. Any platform admin or agent manages them. */
@Injectable()
export default class TicketTagService {
    /** The ticket tag repository, plus the logger. */
    constructor(
        @InjectRepository(TicketTag)
        private ticketTagRepository: Repository<TicketTag>,
        private logger: LoggerService
    ) {}

    /** Creates a ticket tag. A `slug` already in use is refused by the database's unique constraint, which the global
     * TypeORM filter answers with a 409. */
    async create(data: TicketTagCreateDTO) {
        const logContext = 'TicketTagService-create';

        const ticketTag = await this.ticketTagRepository.save(
            this.ticketTagRepository.create({ label: data.label, slug: data.slug })
        );

        this.logger.debug(`Ticket tag created successfully: ${ticketTag.slug} (ID: ${ticketTag.id})`, logContext);

        return ticketTag;
    }

    /** Deletes the ticket tag for good. The database removes its rows from the ticket join table, so it drops off every
     * ticket; ticket history keeps its slug.
     * @throws NotFoundException when the ticket tag doesn't exist. */
    async delete(id: string) {
        const logContext = 'TicketTagService-delete';

        const ticketTag = await this.findOrFail(id, logContext);

        await this.ticketTagRepository.delete(id);

        this.logger.debug(`Ticket tag deleted successfully: ${ticketTag.slug} (ID: ${id})`, logContext);

        return { status: 'success' };
    }

    /** Every ticket tag, ordered by label, each with how many tickets have it. */
    async readAll() {
        const logContext = 'TicketTagService-readAll';

        const ticketTagList = await this.ticketTagRepository.find({ order: { label: 'ASC' } });

        const ticketCounts = await this.countTickets();

        this.logger.debug(`Retrieved ${ticketTagList.length} ticket tag(s)`, logContext);

        return ticketTagList.map((ticketTag) => ({ ...ticketTag, ticketCount: ticketCounts.get(ticketTag.id) ?? 0 }));
    }

    /** One ticket tag, with how many tickets have it.
     * @throws NotFoundException when the ticket tag doesn't exist. */
    async readOne(id: string) {
        const logContext = 'TicketTagService-readOne';

        const ticketTag = await this.findOrFail(id, logContext);
        const ticketCounts = await this.countTickets(id);

        this.logger.debug(`Ticket tag retrieved successfully: ${ticketTag.slug} (ID: ${id})`, logContext);

        return { ...ticketTag, ticketCount: ticketCounts.get(id) ?? 0 };
    }

    /** Updates the ticket tag's slug or label.
     * @throws NotFoundException when the ticket tag doesn't exist. */
    async update(id: string, data: TicketTagUpdateDTO) {
        const logContext = 'TicketTagService-update';

        const updatedTicketTag = await this.ticketTagRepository.preload({ ...data, id });

        if (!updatedTicketTag) {
            this.logger.warn(`Ticket tag update failed: Ticket tag not found for ID: ${id}`, logContext);
            throw new NotFoundException('Ticket tag not found.');
        }

        const result = await this.ticketTagRepository.save(updatedTicketTag);

        this.logger.debug(`Ticket tag updated successfully: ${id}`, logContext);

        return result;
    }

    /** How many tickets have each ticket tag, or only the ticket tag with `ticketTagID`, keyed by ticket tag ID. One
     * grouped query over the ticket join table, so no ticket is loaded. A ticket tag on no ticket has no entry. */
    private async countTickets(ticketTagID?: string) {
        const query = this.ticketTagRepository.manager
            .createQueryBuilder(Ticket, 'ticket')
            .innerJoin('ticket.ticketTagList', 'ticketTag')
            .select('ticketTag.id', 'ticketTagID')
            .addSelect('COUNT(*)', 'ticketCount')
            .groupBy('ticketTag.id');

        if (ticketTagID) {
            query.where('ticketTag.id = :ticketTagID', { ticketTagID });
        }

        /** Postgres returns a count as a string. */
        const rowList = await query.getRawMany<{ ticketTagID: string; ticketCount: string }>();

        return new Map(rowList.map((row) => [row.ticketTagID, Number(row.ticketCount)]));
    }

    /** The ticket tag with `id`.
     * @throws NotFoundException when it doesn't exist. */
    private async findOrFail(id: string, logContext: string) {
        const ticketTag = await this.ticketTagRepository.findOne({ where: { id } });

        if (!ticketTag) {
            this.logger.warn(`Ticket tag not found with ID: ${id}`, logContext);
            throw new NotFoundException('Ticket tag not found.');
        }

        return ticketTag;
    }
}
