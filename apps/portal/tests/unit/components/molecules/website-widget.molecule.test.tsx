// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import WebsiteWidget from '@/components/molecules/website-widget.molecule';

jest.mock('@heroui/react', () => ({
    Button: ({ children, onPress, ...props }: any) => {
        // `radius` and `size` are HeroUI-only props; keep them off the native element
        const domProps = { ...props };
        delete domProps.radius;
        delete domProps.size;

        return (
            <button {...domProps} onClick={onPress}>
                {children}
            </button>
        );
    }
}));

const logos = [
    { color: 'Black', file: 'black', isDarkPanel: false },
    { color: 'Dark', file: 'dark', isDarkPanel: false },
    { color: 'Light', file: 'light', isDarkPanel: true },
    { color: 'White', file: 'white', isDarkPanel: true }
];

describe('WebsiteWidget', () => {
    beforeEach(() => {
        process.env.NEXT_PUBLIC_STORAGE_URL_WIDGET = 'https://cdn.example.test/widgets';
    });

    it('explains what to do with the code', () => {
        render(<WebsiteWidget entity='podcast' slug='my-podcast' />);

        expect(screen.getByRole('heading', { level: 3, name: 'Website Widget' })).toBeInTheDocument();
        expect(screen.getByText(/Copy the code for your desired widget/)).toBeInTheDocument();
    });

    it('shows the four logos, in order, each with a preview heading', () => {
        render(<WebsiteWidget entity='podcast' slug='my-podcast' />);

        expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
            'Website Widget',
            'Black Logo Preview:',
            'Dark Logo Preview:',
            'Light Logo Preview:',
            'White Logo Preview:'
        ]);
    });

    it.each(logos)('previews the $color logo from the widget storage', ({ color, file }) => {
        render(<WebsiteWidget entity='podcast' slug='my-podcast' />);

        expect(screen.getByAltText(`VeteranDB ${color} Logo`)).toHaveAttribute(
            'src',
            `https://cdn.example.test/widgets/logo-horizontal-${file}.png`
        );
    });

    it.each(logos)('gives the $color logo its own code block and Copy button', ({ color }) => {
        render(<WebsiteWidget entity='podcast' slug='my-podcast' />);

        expect(screen.getByLabelText(`${color} logo widget code`).tagName).toBe('PRE');
        expect(
            screen.getByRole('button', { name: `Copy ${color.toLowerCase()} logo widget code` })
        ).toBeInTheDocument();
    });

    it.each(['business', 'directory', 'nonprofit', 'podcast'] as const)(
        'links the %s widgets to the listing page over https',
        (entity) => {
            render(<WebsiteWidget entity={entity} slug='the-slug' />);

            screen.getAllByRole('button', { name: /^Copy/ }).forEach((button) => {
                const code = button.parentElement?.querySelector('code')?.textContent;

                expect(code).toContain(`href="https://veterandb.com/${entity}/the-slug"`);
            });
        }
    );

    it.each(logos)(
        'puts the $color logo on the right panel, with the matching headings and code block',
        ({ color, isDarkPanel }) => {
            const { container } = render(<WebsiteWidget entity='podcast' slug='my-podcast' />);

            const panel = screen.getByRole('heading', { name: `${color} Logo Preview:` }).parentElement as HTMLElement;
            const codeBlock = screen.getByLabelText(`${color} logo widget code`);

            expect(container.contains(panel)).toBe(true);
            expect(panel).toHaveClass(isDarkPanel ? 'bg-greenDarkest' : 'bg-gray-100');
            expect(screen.getByRole('heading', { name: `${color} Logo Preview:` })).toHaveClass(
                isDarkPanel ? 'text-white' : 'text-greenDarkest'
            );
            expect(codeBlock).toHaveClass(isDarkPanel ? 'bg-sandLight' : 'bg-greenDarkest');
        }
    );
});
