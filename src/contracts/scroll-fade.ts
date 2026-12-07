/**
 * Class names of a scroll fade: edge fades on a scroll container that hint
 * there is more to scroll. Pure CSS — scroll-driven animations grow each
 * edge's fade as content hides behind it, so an axis without overflow shows
 * no fade. The class goes on the scroller itself; no wrapper, no script.
 */
export const scrollFade = {
  name: "scroll-fade",
  root: "ca-scroll-fade",
  variant: {
    /** Fade the block edges only. */
    y: "ca-scroll-fade--y",
    /** Fade the inline edges only. */
    x: "ca-scroll-fade--x",
    /** Add chevron cues on the block edges that still hide content. */
    cue: "ca-scroll-fade--cue",
  },
  size: {
    sm: "ca-scroll-fade--sm",
    md: "ca-scroll-fade--md",
    lg: "ca-scroll-fade--lg",
  },
} as const;
