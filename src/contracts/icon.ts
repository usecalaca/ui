/**
 * Class names of an icon: an inline graphic (SVG) that scales with the
 * surrounding text. Sizes are relative to the font size, so an icon in a
 * heading grows with it.
 *
 * `skinAttribute` names the variant hook: several sibling elements may each
 * carry `data-icon-skin="<name>"` — generated skin CSS hides them all and
 * shows only the variant of the nearest `data-skin` region, so one markup
 * draws the icon in the worn skin's own hand. A skin set's default skin
 * variant also shows outside every region, where the skeleton rules.
 */
export const icon = {
  name: "icon",
  root: "ca-icon",
  skinAttribute: "data-icon-skin",
  size: {
    sm: "ca-icon--sm",
    lg: "ca-icon--lg",
    xl: "ca-icon--xl",
  },
} as const;
