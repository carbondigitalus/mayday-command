// Custom Modules
import { activeStatusFilter, myDepartmentsFilter } from '../../../src/constants/ticket.constants';

describe('ticket constants', () => {
    it('spells the ticket list filter values the API and the portal agree on', () => {
        expect(activeStatusFilter).toBe('active');
        expect(myDepartmentsFilter).toBe('mine');
    });
});
