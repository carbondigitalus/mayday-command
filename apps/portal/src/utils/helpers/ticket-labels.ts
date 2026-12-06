// Shared Modules
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

/** How a value is shown: its text, and the color of the chip it appears in. */
export interface TicketLabel {
    color: 'danger' | 'default' | 'primary' | 'secondary' | 'success' | 'warning';
    label: string;
}

/** How each priority is shown. */
export const priorityDetails: Record<TicketPriority, TicketLabel> = {
    [TicketPriority.High]: { color: 'warning', label: 'High' },
    [TicketPriority.Low]: { color: 'default', label: 'Low' },
    [TicketPriority.Normal]: { color: 'primary', label: 'Normal' },
    [TicketPriority.Urgent]: { color: 'danger', label: 'Urgent' }
};

/** How each status is shown. */
export const statusDetails: Record<TicketStatus, TicketLabel> = {
    [TicketStatus.Blocked]: { color: 'danger', label: 'Blocked' },
    [TicketStatus.Closed]: { color: 'default', label: 'Closed' },
    [TicketStatus.Locked]: { color: 'default', label: 'Locked' },
    [TicketStatus.Open]: { color: 'primary', label: 'Open' },
    [TicketStatus.Pending]: { color: 'warning', label: 'Pending' },
    [TicketStatus.Resolved]: { color: 'success', label: 'Resolved' },
    [TicketStatus.Testing]: { color: 'secondary', label: 'Testing' }
};

/** How each type is shown. */
export const typeDetails: Record<TicketType, TicketLabel> = {
    [TicketType.Bug]: { color: 'danger', label: 'Bug' },
    [TicketType.FeatureRequest]: { color: 'secondary', label: 'Feature request' },
    [TicketType.General]: { color: 'default', label: 'General' },
    [TicketType.Incident]: { color: 'warning', label: 'Incident' },
    [TicketType.Question]: { color: 'primary', label: 'Question' },
    [TicketType.WorkRequest]: { color: 'success', label: 'Work request' }
};
