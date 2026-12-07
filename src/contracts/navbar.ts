/**
 * Class names of the navbar: brand, main links, actions, a menu button,
 * dual-surface logos, and a shared glide highlight.
 * Below 40rem of its own width (64rem with the roomy layout) the links move
 * into a popover that the menu button opens; above it they sit in the bar.
 * The glide is a shared highlight the navbar-glide behavior slides to the
 * link under the pointer or keyboard focus.
 */
export const navbar = {
  name: "navbar",
  root: "ca-navbar",
  parts: {
    brand: "ca-navbar__brand",
    menu: "ca-navbar__menu",
    link: "ca-navbar__link",
    actions: "ca-navbar__actions",
    toggle: "ca-navbar__toggle",
    glide: "ca-navbar__glide",
    logoLight: "ca-navbar__logo-light",
    logoDark: "ca-navbar__logo-dark",
  },
  layout: {
    roomy: "ca-navbar--roomy",
    floating: "ca-navbar--floating",
  },
} as const;
