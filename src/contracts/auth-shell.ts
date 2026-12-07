/**
 * Class names of the auth shell: a viewport-tall grid whose template is
 * data — --ca-auth-template holds the whole grid-template shorthand and
 * the named areas "panel" and "main" cover the contract parts, so any
 * arrangement (panel on either side, above the form, extra regions) is
 * one variable plus [grid-area:*] utilities on host elements. The card
 * layout centers the card and hides the panel; the split layout shows
 * the panel beside the form column once the viewport is 48rem wide (the
 * ca-auth-shell-wide variant). The host composes the panel's content.
 */
export const authShell = {
  name: "auth-shell",
  root: "ca-auth-shell",
  parts: {
    panel: "ca-auth-shell__panel",
    main: "ca-auth-shell__main",
    card: "ca-auth-shell__card",
    brand: "ca-auth-shell__brand",
    title: "ca-auth-shell__title",
    description: "ca-auth-shell__description",
    footer: "ca-auth-shell__footer",
  },
  layout: {
    card: "ca-auth-shell--card",
    split: "ca-auth-shell--split",
  },
} as const;
