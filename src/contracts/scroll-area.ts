/**
 * Scroll area: a scrollable region with custom scrollbars. The viewport
 * scrolls natively; `dist/ca-scroll-area.js` renders a scrollbar per
 * overflowing axis with a thumb, and an optional corner — no external
 * library needed.
 */
export const scrollArea = {
  name: "scroll-area",
  root: "ca-scroll-area",
  parts: {
    viewport: "ca-scroll-area__viewport",
    content: "ca-scroll-area__content",
    scrollbar: "ca-scroll-area__scrollbar",
    thumb: "ca-scroll-area__thumb",
    corner: "ca-scroll-area__corner",
  },
  variant: {
    /** Fade out the edges while there is more to scroll. */
    fade: "ca-scroll-area--fade",
    /** Reserve space beside the content when that axis overflows. */
    gutter: "ca-scroll-area--gutter",
  },
} as const;
