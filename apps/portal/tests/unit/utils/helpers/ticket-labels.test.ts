// Shared Modules
import TicketPriority from '@mayday-command/utils/enums/TicketPriority.enum';
import TicketStatus from '@mayday-command/utils/enums/TicketStatus.enum';
import TicketType from '@mayday-command/utils/enums/TicketType.enum';

// Custom Modules
import { priorityDetails, statusDetails, typeDetails } from '../../../../src/utils/helpers/ticket-labels';

describe('ticket labels', () => {
    it.each(Object.values(TicketStatus))('labels the %s status', (status) => {
        expect(statusDetails[status].label.toLowerCase()).toBe(status);
    });

    it.each(Object.values(TicketPriority))('labels the %s priority', (priority) => {
        expect(priorityDetails[priority].label.toLowerCase()).toBe(priority);
    });

    it.each(Object.values(TicketType))('labels the %s type', (type) => {
        expect(typeDetails[type].label.toLowerCase().replace(' ', '-')).toBe(type);
    });
});
