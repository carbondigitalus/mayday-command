// Custom Modules
import { activeStatusFilter, myTeamsFilter } from '../../../src/constants/ticket.constants';

describe('ticket constants', () => {
    it('spells the ticket list filter values the API and the portal agree on', () => {
        expect(activeStatusFilter).toBe('active');
        expect(myTeamsFilter).toBe('mine');
    });
});
