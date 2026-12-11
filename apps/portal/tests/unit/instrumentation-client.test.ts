// NPM Modules
import { z } from 'zod';

// Custom Modules
import '@/instrumentation-client';

describe('instrumentation-client', () => {
    it('stops Zod from testing for eval', () => {
        expect(z.config().jitless).toBe(true);
    });
});
