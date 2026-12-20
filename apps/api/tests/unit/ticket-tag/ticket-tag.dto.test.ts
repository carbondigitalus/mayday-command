// NPM Modules
import { ValidationPipe } from '@nestjs/common';

// Custom Modules
import TicketTagCreateDTO from 'src/ticket-tag/dto/create.dto';
import TicketTagUpdateDTO from 'src/ticket-tag/dto/update.dto';

/** The same validation the app applies to every request body. */
const pipe = new ValidationPipe({ whitelist: true });

describe('TicketTagCreateDTO', () => {
    it('keeps the slug and label, and strips anything else', async () => {
        const body: unknown = await pipe.transform(
            { id: 'ticket-tag-2', label: 'Needs parts', slug: 'needs-parts' },
            { metatype: TicketTagCreateDTO, type: 'body' }
        );

        expect(body).toEqual({ label: 'Needs parts', slug: 'needs-parts' });
    });

    it.each([['Needs-Parts'], ['needs parts'], ['needs_parts'], ['']])('refuses the slug "%s" (400)', async (slug) => {
        await expect(
            pipe.transform({ label: 'Needs parts', slug }, { metatype: TicketTagCreateDTO, type: 'body' })
        ).rejects.toThrow();
    });
});

describe('TicketTagUpdateDTO', () => {
    it('keeps the slug and label, and strips the id', async () => {
        const body: unknown = await pipe.transform(
            { id: 'ticket-tag-2', label: 'Billing', slug: 'billing' },
            { metatype: TicketTagUpdateDTO, type: 'body' }
        );

        expect(body).toEqual({ label: 'Billing', slug: 'billing' });
    });

    it('checks the slug format on update too (400)', async () => {
        await expect(
            pipe.transform({ slug: 'Bad Slug' }, { metatype: TicketTagUpdateDTO, type: 'body' })
        ).rejects.toThrow();
    });
});
