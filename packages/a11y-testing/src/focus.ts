/** The computed styles that can draw a focus ring. */
export interface FocusStyle {
    /** `box-shadow`, which many design systems use to draw the ring. */
    boxShadow: string;
    /** `outline-style`. */
    outlineStyle: string;
    /** `outline-width`, such as `2px`. */
    outlineWidth: string;
}

/** Whether a focused element looks different from an unfocused one (WCAG 2.4.7, focus visible): it has an outline with
 * some width, or a box shadow. The browser reports `none` for the outline style and `0px` for its width when there is
 * no outline. */
export function hasFocusIndicator({ boxShadow, outlineStyle, outlineWidth }: FocusStyle): boolean {
    const hasOutline = outlineStyle !== 'none' && Number.parseFloat(outlineWidth) > 0;
    const hasShadow = boxShadow !== '' && boxShadow !== 'none';

    return hasOutline || hasShadow;
}
