// NPM Modules
import { EntityManager } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';

// Shared Modules
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import Account from 'src/database/account.entity';
import Department from 'src/database/department.entity';
import Tag from 'src/database/tag.entity';
import TicketEvent from 'src/database/ticket-event.entity';
import Ticket from 'src/database/ticket.entity';

/** Collects changes to one {@link Ticket}, with the {@link TicketEvent} that records each one, so they're saved
 * together. Setting a value the ticket already has does nothing, so no empty events are written. The ticket must be
 * loaded with its assigned account and department. */
export default class TicketChanges {
    /** One event per change, in the order the changes were made. */
    private readonly events: QueryDeepPartialEntity<TicketEvent>[] = [];

    /** Column changes for the ticket's row. */
    private readonly values: QueryDeepPartialEntity<Ticket> = {};

    /** Tags to link to the ticket. */
    private readonly tagsAdded: Tag[] = [];

    /** Tags to unlink from the ticket. */
    private readonly tagsRemoved: Tag[] = [];

    /** The assignee as of the changes so far. */
    private account: Account | null;

    /** The department as of the changes so far. */
    private department: Department | null;

    /** Starts from `ticket` as loaded. `actor` is recorded on every event; null means the system made the change. */
    constructor(
        private readonly ticket: Ticket,
        private readonly actor: Account | null
    ) {
        this.account = ticket.assignedAccount ?? null;
        this.department = ticket.assignedDepartment ?? null;
    }

    /** The assignee the ticket will have once these changes are saved. */
    get assignedAccount() {
        return this.account;
    }

    /** The department the ticket will have once these changes are saved. */
    get assignedDepartment() {
        return this.department;
    }

    /** Links `tagList` to the ticket, each with a "tag added" event holding the tag's slug. */
    addTags(tagList: Tag[]) {
        for (const tag of tagList) {
            this.record(TicketEventType.TagAdded, null, tag.slug);
            this.tagsAdded.push(tag);
        }
    }

    /** Unlinks `tagList` from the ticket, each with a "tag removed" event holding the tag's slug. */
    removeTags(tagList: Tag[]) {
        for (const tag of tagList) {
            this.record(TicketEventType.TagRemoved, tag.slug, null);
            this.tagsRemoved.push(tag);
        }
    }

    /** Writes the changes and their events through `manager`, which should be inside a transaction. With no column
     * changes, the ticket's `updatedOn` is still touched, so a reply alone counts as activity. */
    async save(manager: EntityManager) {
        await manager.update(
            Ticket,
            this.ticket.id,
            Object.keys(this.values).length ? this.values : { updatedOn: new Date() }
        );

        if (this.tagsAdded.length || this.tagsRemoved.length) {
            await manager
                .createQueryBuilder()
                .relation(Ticket, 'tagList')
                .of(this.ticket.id)
                .addAndRemove(
                    this.tagsAdded.map((tag) => tag.id),
                    this.tagsRemoved.map((tag) => tag.id)
                );
        }

        if (this.events.length) {
            await manager.insert(TicketEvent, this.events);
        }
    }

    /** Assigns the ticket to `account`, or unassigns it when null, with an "account changed" event. */
    setAccount(account: Account | null) {
        if (this.account?.id === account?.id) {
            return;
        }

        this.record(TicketEventType.AccountChanged, this.account?.id ?? null, account?.id ?? null);
        this.account = account;
        this.values.assignedAccount = account ? { id: account.id } : null;
    }

    /** Sends the ticket to `department`, or clears it when null. `type` is the event to record: "department changed"
     * normally, or "department archived" when it's cleared because the department was retired. */
    setDepartment(department: Department | null, type = TicketEventType.DepartmentChanged) {
        if (this.department?.id === department?.id) {
            return;
        }

        this.record(type, this.department?.id ?? null, department?.id ?? null);
        this.department = department;
        this.values.assignedDepartment = department ? { id: department.id } : null;
    }

    /** Changes the ticket's priority, with a "priority changed" event. */
    setPriority(priority: TicketPriority) {
        if (this.ticket.priority === priority) {
            return;
        }

        this.record(TicketEventType.PriorityChanged, this.ticket.priority, priority);
        this.values.priority = priority;
    }

    /** Changes the ticket's status and restarts its timer clock, with a "status changed" event. */
    setStatus(status: TicketStatus) {
        if (this.ticket.status === status) {
            return;
        }

        this.record(TicketEventType.StatusChanged, this.ticket.status, status);
        this.values.status = status;
        this.values.statusChangedOn = new Date();
    }

    /** Changes the ticket's type, with a "type changed" event. */
    setType(type: TicketType) {
        if (this.ticket.type === type) {
            return;
        }

        this.record(TicketEventType.TypeChanged, this.ticket.type, type);
        this.values.type = type;
    }

    /** Queues one event for this ticket by the actor. */
    private record(type: TicketEventType, fromValue: string | null, toValue: string | null) {
        this.events.push({ actor: this.actor, fromValue, ticket: { id: this.ticket.id }, toValue, type });
    }
}
