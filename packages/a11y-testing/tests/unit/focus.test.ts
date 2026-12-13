// Custom Modules
import { hasFocusIndicator } from '../../src/focus';

describe('hasFocusIndicator', () => {
    it.each([
        ['a solid outline', { boxShadow: 'none', outlineStyle: 'solid', outlineWidth: '2px' }],
        ['the browser default ring', { boxShadow: 'none', outlineStyle: 'auto', outlineWidth: '1px' }],
        ['a box shadow ring', { boxShadow: 'rgb(0, 0, 0) 0px 0px 0px 2px', outlineStyle: 'none', outlineWidth: '0px' }]
    ])('is true with %s', (_name, style) => {
        expect(hasFocusIndicator(style)).toBe(true);
    });

    it.each([
        ['no outline and no shadow', { boxShadow: 'none', outlineStyle: 'none', outlineWidth: '0px' }],
        ['an outline with no width', { boxShadow: 'none', outlineStyle: 'solid', outlineWidth: '0px' }],
        ['an outline style that is none', { boxShadow: 'none', outlineStyle: 'none', outlineWidth: '3px' }],
        ['an empty shadow', { boxShadow: '', outlineStyle: 'none', outlineWidth: '0px' }]
    ])('is false with %s', (_name, style) => {
        expect(hasFocusIndicator(style)).toBe(false);
    });
});
