// Custom Modules
import { standardTags } from '../../src/tags';

describe('standardTags', () => {
    it('is WCAG 2.2 AA plus the best practices, and nothing else', () => {
        expect([...standardTags].sort()).toEqual(
            ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'].sort()
        );
    });

    it('lists each tag once', () => {
        expect(new Set(standardTags).size).toBe(standardTags.length);
    });
});
