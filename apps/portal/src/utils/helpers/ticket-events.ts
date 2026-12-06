// Shared Modules
import TicketEventDTO from '@mayday-command/utils/dtos/TicketEvent.dto';
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';

// Custom Modules
import { priorityDetails, statusDetails, TicketLabel, typeDetails } from 'utils/helpers/ticket-labels';

/** A person's full name, or `fallback` when there is none, as when the system made the change. */
export function personName(
    person: { firstName?: string; lastName?: string } | null | undefined,
    fallback = 'Someone'
): string {
    return [person?.firstName, person?.lastName].filter(Boolean).join(' ') || fallback;
}

/** The text `details` has for `value`, or `value` itself when it has none. */
function labelOf(details: Record<string, TicketLabel>, value: string): string {
    return details[value]?.label ?? value;
}

/** One line of a ticket's activity, such as `Sam Staff changed the status from Open to Pending`. Values the portal
 * has no label for are shown as they are. */
export function describeEvent(event: TicketEventDTO): string {
    const actor = personName(event.actor, 'The system');
    const from = event.fromValue ?? '';
    const to = event.toValue ?? '';

    switch (event.type) {
        case TicketEventType.AccountChanged:
            return `${actor} changed the assignee from ${event.fromLabel ?? 'nobody'} to ${event.toLabel ?? 'nobody'}`;
        case TicketEventType.Created:
            return `${actor} created the ticket`;
        case TicketEventType.DepartmentArchived:
            return `The ${event.fromLabel ?? 'assigned'} department was retired, so the ticket has no department`;
        case TicketEventType.DepartmentChanged:
            return `${actor} changed the department from ${event.fromLabel ?? 'none'} to ${event.toLabel ?? 'none'}`;
        case TicketEventType.PriorityChanged:
            return `${actor} changed the priority from ${labelOf(priorityDetails, from)} to ${labelOf(priorityDetails, to)}`;
        case TicketEventType.StatusChanged:
            return `${actor} changed the status from ${labelOf(statusDetails, from)} to ${labelOf(statusDetails, to)}`;
        case TicketEventType.TagAdded:
            return `${actor} added the tag ${to}`;
        case TicketEventType.TagRemoved:
            return `${actor} removed the tag ${from}`;
        case TicketEventType.TypeChanged:
            return `${actor} changed the type from ${labelOf(typeDetails, from)} to ${labelOf(typeDetails, to)}`;
        default:
            return `${actor} updated the ticket`;
    }
}
