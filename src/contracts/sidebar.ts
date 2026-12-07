/**
 * Class names of a sidebar: grouped navigation links beside the content.
 * A link is an icon, a label and an optional trailing state slot — a badge
 * or count — so it still works when its surrounding ca-app-shell collapses
 * to an icon rail. A group may be a <details> whose <summary> is its
 * group-label; the browser opens and closes it, no script. The flyout is a
 * tooltip-like box a behavior positions beside a folded rail item. The
 * glide is a shared highlight the sidebar-glide behavior slides to the
 * link under the pointer or keyboard focus.
 */
export const sidebar = {
  name: "sidebar",
  root: "ca-sidebar",
  parts: {
    brand: "ca-sidebar__brand",
    brandMark: "ca-sidebar__brand-mark",
    brandName: "ca-sidebar__brand-name",
    group: "ca-sidebar__group",
    groupLabel: "ca-sidebar__group-label",
    heading: "ca-sidebar__heading",
    subheading: "ca-sidebar__subheading",
    list: "ca-sidebar__list",
    link: "ca-sidebar__link",
    glide: "ca-sidebar__glide",
    flyout: "ca-sidebar__flyout",
    icon: "ca-sidebar__icon",
    label: "ca-sidebar__label",
    state: "ca-sidebar__state",
  },
} as const;
