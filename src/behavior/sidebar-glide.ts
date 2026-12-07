/**
 * Sidebar glide: one shared `.ca-sidebar__glide` highlight slides to the
 * `.ca-sidebar__link` or `.ca-sidebar__group-label` under the pointer or
 * keyboard focus instead of every row fading its own fill. The behavior
 * marks the sidebar `data-ca-glide`, and core CSS uses that flag to
 * suppress the rows' own hover fill so it never paints twice.
 *
 * Hosts may render the span themselves
 * (`<span class="ca-sidebar__glide" aria-hidden="true">`) so the class
 * stays in their Tailwind content; the behavior creates it when absent —
 * safelist the class then. One set of delegated listeners serves every
 * `.ca-sidebar`, including ones a framework adds later. No-op during
 * server rendering and on devices that cannot hover.
 */
const SIDEBAR = ".ca-sidebar";
const ROW = ".ca-sidebar__link, .ca-sidebar__group-label";
const GLIDE = "ca-sidebar__glide";

interface Glide {
  sidebar: HTMLElement;
  el: HTMLElement;
  row: HTMLElement | null;
  shown: boolean;
}

if (typeof document !== "undefined" && matchMedia("(hover: hover)").matches) {
  const states = new WeakMap<HTMLElement, Glide>();

  const hide = (glide: Glide) => {
    glide.shown = false;
    glide.row = null;
    glide.el.removeAttribute("data-visible");
  };

  const place = (sidebar: HTMLElement, row: HTMLElement) => {
    let glide = states.get(sidebar);
    if (!glide) {
      const el =
        sidebar.querySelector<HTMLElement>(`.${GLIDE}`) ??
        Object.assign(document.createElement("span"), { className: GLIDE });
      el.setAttribute("aria-hidden", "true");
      if (!el.isConnected) sidebar.appendChild(el);
      glide = { sidebar, el, row: null, shown: false };
      states.set(sidebar, glide);
      sidebar.setAttribute("data-ca-glide", "");
      new ResizeObserver(() => glide!.row && place(sidebar, glide!.row)).observe(sidebar);
    }
    const rect = row.getBoundingClientRect();
    // A row that left the layout (hidden group, closed drawer) has nothing to mark.
    if (!rect.width || !rect.height) {
      hide(glide);
      return;
    }
    const host = sidebar.getBoundingClientRect();
    // The first placement only fades in — sliding in from the corner
    // would read as a glitch; every move after that glides.
    if (!glide.shown) glide.el.style.transition = "opacity 150ms ease";
    glide.el.style.translate = `${rect.left - host.left}px ${rect.top - host.top}px`;
    glide.el.style.inlineSize = `${rect.width}px`;
    glide.el.style.blockSize = `${rect.height}px`;
    glide.el.style.borderRadius = getComputedStyle(row).borderRadius;
    glide.row = row;
    if (!glide.shown) {
      void glide.el.offsetWidth;
      glide.el.style.transition = "";
      glide.shown = true;
    }
    glide.el.setAttribute("data-visible", "");
  };

  const findRow = (target: EventTarget | null): [HTMLElement, HTMLElement] | null => {
    const row = target instanceof Element ? target.closest<HTMLElement>(ROW) : null;
    const sidebar = row?.closest<HTMLElement>(SIDEBAR);
    return row && sidebar ? [sidebar, row] : null;
  };

  // The glide state of the sidebar the event belongs to — null when the
  // pointer or focus moved inside the same sidebar instead of leaving it.
  const leaving = (target: EventTarget | null, related: EventTarget | null): Glide | null => {
    const sidebar = target instanceof Element ? target.closest<HTMLElement>(SIDEBAR) : null;
    const glide = (sidebar && states.get(sidebar)) ?? null;
    return glide && !(related instanceof Node && sidebar!.contains(related)) ? glide : null;
  };

  const track = (event: Event) => {
    const hit = findRow(event.target);
    if (hit) place(...hit);
  };
  document.addEventListener("pointerover", track);
  document.addEventListener("focusin", track);
  document.addEventListener("pointerout", (event) => {
    const glide = leaving(event.target, (event as PointerEvent).relatedTarget);
    if (glide) hide(glide);
  });
  document.addEventListener("focusout", (event) => {
    const glide = leaving(event.target, event.relatedTarget);
    if (glide) hide(glide);
  });
  // Rows move under a resting pointer when the list scrolls, a group
  // toggles, or the rail resizes: re-measure the current row.
  const replace = (event: Event) => {
    const sidebar = event.target instanceof Element ? event.target.closest<HTMLElement>(SIDEBAR) : null;
    const glide = (sidebar && states.get(sidebar)) ?? null;
    if (glide?.row) place(glide.sidebar, glide.row);
  };
  document.addEventListener("scroll", replace, true);
  document.addEventListener("toggle", replace, true);
}

// A module, so it can be imported for its side effect in typed code.
export {};
