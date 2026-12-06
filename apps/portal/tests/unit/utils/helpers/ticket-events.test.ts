// Shared Modules
import TicketEventType from '@mayday-command/utils/enums/TicketEventType.enum';

// Custom Modules
import { describeEvent, personName } from '../../../../src/utils/helpers/ticket-events';

const sam = { firstName: 'Sam', id: 'a', lastName: 'Staff' };

describe('personName', () => {
    it('joins the names, or gives the fallback', () => {
        expect(personName(sam)).toBe('Sam Staff');
        expect(personName({ firstName: 'Sam' })).toBe('Sam');
        expect(personName(null)).toBe('Someone');
        expect(personName(undefined, '')).toBe('');
    });
});

describe('describeEvent', () => {
    it.each([
        [{ type: TicketEventType.Created }, 'Sam Staff created the ticket'],
        [
            { fromLabel: 'Ann Agent', toLabel: null, type: TicketEventType.AccountChanged },
            'Sam Staff changed the assignee from Ann Agent to nobody'
        ],
        [
            { fromLabel: null, toLabel: 'IT', type: TicketEventType.DepartmentChanged },
            'Sam Staff changed the department from none to IT'
        ],
        [
            { fromLabel: 'IT', type: TicketEventType.DepartmentArchived },
            'The IT department was retired, so the ticket has no department'
        ],
        [
            { fromLabel: null, type: TicketEventType.DepartmentArchived },
            'The assigned department was retired, so the ticket has no department'
        ],
        [
            { fromValue: 'normal', toValue: 'urgent', type: TicketEventType.PriorityChanged },
            'Sam Staff changed the priority from Normal to Urgent'
        ],
        [
            { fromValue: 'open', toValue: 'mystery', type: TicketEventType.StatusChanged },
            'Sam Staff changed the status from Open to mystery'
        ],
        [
            { fromValue: 'general', toValue: 'bug', type: TicketEventType.TypeChanged },
            'Sam Staff changed the type from General to Bug'
        ],
        [{ toValue: 'needs-parts', type: TicketEventType.TagAdded }, 'Sam Staff added the tag needs-parts'],
        [{ fromValue: 'needs-parts', type: TicketEventType.TagRemoved }, 'Sam Staff removed the tag needs-parts']
    ])('describes %j', (event, text) => {
        expect(describeEvent({ actor: sam, ...event })).toBe(text);
    });

    it('credits the system when there is no actor, and handles an unknown type', () => {
        expect(describeEvent({ actor: null, type: TicketEventType.Created })).toBe('The system created the ticket');
        expect(describeEvent({ actor: sam })).toBe('Sam Staff updated the ticket');
    });

    it('describes an account change with no labels', () => {
        expect(describeEvent({ actor: sam, type: TicketEventType.AccountChanged })).toBe(
            'Sam Staff changed the assignee from nobody to nobody'
        );
        expect(describeEvent({ actor: sam, type: TicketEventType.DepartmentChanged })).toBe(
            'Sam Staff changed the department from none to none'
        );
    });
});
