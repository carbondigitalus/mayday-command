// NPM Modules
import {
    DataSource,
    EntityManager,
    InsertResult,
    RelationQueryBuilder,
    SelectQueryBuilder,
    UpdateResult
} from 'typeorm';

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
import TicketChanges from 'src/ticket/ticket-changes';

describe('TicketChanges', () => {
    const actor = Object.assign(new Account(), { id: 'agent-1' });
    const agent = Object.assign(new Account(), { id: 'agent-2' });
    const buildings = Object.assign(new Department(), { id: 'dept-1' });
    const billing = Object.assign(new Department(), { id: 'dept-2' });

    /** A real entity manager that never connects; only the methods `save` calls are replaced. */
    let manager: EntityManager;
    let update: jest.SpiedFunction<EntityManager['update']>;
    let insert: jest.SpiedFunction<EntityManager['insert']>;
    let createQueryBuilder: jest.SpiedFunction<EntityManager['createQueryBuilder']>;
    let relationOf: jest.SpiedFunction<RelationQueryBuilder<Ticket>['of']>;
    let addAndRemove: jest.SpiedFunction<RelationQueryBuilder<Ticket>['addAndRemove']>;

    const buildTicket = (overrides: Partial<Ticket> = {}) =>
        Object.assign(new Ticket(), {
            assignedAccount: null,
            assignedDepartment: null,
            id: 'ticket-1',
            priority: TicketPriority.Normal,
            status: TicketStatus.Open,
            type: TicketType.General,
            ...overrides
        });

    /** Checks `save` inserted exactly these events, in order, each also carrying the shared actor and ticket. */
    const expectEvents = (eventList: Pick<TicketEvent, 'fromValue' | 'toValue' | 'type'>[]) =>
        expect(insert).toHaveBeenCalledWith(
            TicketEvent,
            eventList.map((event) => expect.objectContaining(event))
        );

    beforeEach(() => {
        const dataSource = new DataSource({ type: 'postgres' });
        manager = dataSource.manager;

        const selectBuilder = new SelectQueryBuilder(dataSource);
        const relationBuilder = new RelationQueryBuilder<Ticket>(selectBuilder);

        update = jest.spyOn(manager, 'update').mockResolvedValue(new UpdateResult());
        insert = jest.spyOn(manager, 'insert').mockResolvedValue(new InsertResult());
        createQueryBuilder = jest.spyOn(manager, 'createQueryBuilder').mockReturnValue(selectBuilder);
        jest.spyOn(selectBuilder, 'relation').mockReturnValue(relationBuilder);
        relationOf = jest.spyOn(relationBuilder, 'of').mockReturnValue(relationBuilder);
        addAndRemove = jest.spyOn(relationBuilder, 'addAndRemove').mockResolvedValue(undefined);
    });

    it('records each change with its before and after values, and updates the row once', async () => {
        const changes = new TicketChanges(buildTicket(), actor);

        changes.setStatus(TicketStatus.Pending);
        changes.setPriority(TicketPriority.Urgent);
        changes.setType(TicketType.Bug);
        changes.setDepartment(buildings);
        changes.setAccount(agent);
        await changes.save(manager);

        expect(update).toHaveBeenCalledTimes(1);
        expect(update).toHaveBeenCalledWith(Ticket, 'ticket-1', {
            assignedAccount: { id: 'agent-2' },
            assignedDepartment: { id: 'dept-1' },
            priority: TicketPriority.Urgent,
            status: TicketStatus.Pending,
            statusChangedOn: expect.any(Date),
            type: TicketType.Bug
        });
        expectEvents([
            { fromValue: 'open', toValue: 'pending', type: TicketEventType.StatusChanged },
            { fromValue: 'normal', toValue: 'urgent', type: TicketEventType.PriorityChanged },
            { fromValue: 'general', toValue: 'bug', type: TicketEventType.TypeChanged },
            { fromValue: null, toValue: 'dept-1', type: TicketEventType.DepartmentChanged },
            { fromValue: null, toValue: 'agent-2', type: TicketEventType.AccountChanged }
        ]);
    });

    it('puts the actor and ticket on every event', async () => {
        const changes = new TicketChanges(buildTicket(), actor);

        changes.setStatus(TicketStatus.Closed);
        await changes.save(manager);

        expect(insert).toHaveBeenCalledWith(TicketEvent, [
            expect.objectContaining({ actor, ticket: { id: 'ticket-1' } })
        ]);
    });

    it('records a null actor for a system change', async () => {
        const changes = new TicketChanges(buildTicket(), null);

        changes.setStatus(TicketStatus.Closed);
        await changes.save(manager);

        expect(insert).toHaveBeenCalledWith(TicketEvent, [expect.objectContaining({ actor: null })]);
    });

    it('writes no event for a value the ticket already has', async () => {
        const changes = new TicketChanges(
            buildTicket({ assignedAccount: agent, assignedDepartment: buildings }),
            actor
        );

        changes.setStatus(TicketStatus.Open);
        changes.setPriority(TicketPriority.Normal);
        changes.setType(TicketType.General);
        changes.setDepartment(Object.assign(new Department(), { id: 'dept-1' }));
        changes.setAccount(Object.assign(new Account(), { id: 'agent-2' }));
        await changes.save(manager);

        expect(insert).not.toHaveBeenCalled();
    });

    it('only touches updatedOn when nothing on the row changed, so a reply alone counts as activity', async () => {
        await new TicketChanges(buildTicket(), actor).save(manager);

        expect(update).toHaveBeenCalledWith(Ticket, 'ticket-1', { updatedOn: expect.any(Date) });
    });

    it('clears the department and assignee with null, recording what they were', async () => {
        const changes = new TicketChanges(
            buildTicket({ assignedAccount: agent, assignedDepartment: buildings }),
            actor
        );

        changes.setDepartment(null, TicketEventType.DepartmentArchived);
        changes.setAccount(null);
        await changes.save(manager);

        expect(update).toHaveBeenCalledWith(Ticket, 'ticket-1', { assignedAccount: null, assignedDepartment: null });
        expectEvents([
            { fromValue: 'dept-1', toValue: null, type: TicketEventType.DepartmentArchived },
            { fromValue: 'agent-2', toValue: null, type: TicketEventType.AccountChanged }
        ]);
    });

    it('tracks the department and assignee as changed so far', () => {
        const changes = new TicketChanges(buildTicket({ assignedDepartment: buildings }), actor);

        changes.setDepartment(billing);
        changes.setAccount(agent);

        expect(changes.assignedDepartment).toBe(billing);
        expect(changes.assignedAccount).toBe(agent);
    });

    it('links and unlinks tags, recording each tag by its slug', async () => {
        const changes = new TicketChanges(buildTicket(), actor);

        changes.addTags([Object.assign(new Tag(), { id: 'tag-1', slug: 'needs-parts' })]);
        changes.removeTags([Object.assign(new Tag(), { id: 'tag-2', slug: 'billing' })]);
        await changes.save(manager);

        expect(relationOf).toHaveBeenCalledWith('ticket-1');
        expect(addAndRemove).toHaveBeenCalledWith(['tag-1'], ['tag-2']);
        expectEvents([
            { fromValue: null, toValue: 'needs-parts', type: TicketEventType.TagAdded },
            { fromValue: 'billing', toValue: null, type: TicketEventType.TagRemoved }
        ]);
    });

    it('leaves the tag join table alone when no tags changed', async () => {
        const changes = new TicketChanges(buildTicket(), actor);

        changes.setPriority(TicketPriority.High);
        await changes.save(manager);

        expect(createQueryBuilder).not.toHaveBeenCalled();
    });
});
