/**
 * Navbar glide: one shared `.ca-navbar__glide` highlight slides to the
 * `.ca-navbar__link` under the pointer or keyboard focus instead of every
 * link fading its own fill. The behavior marks the navbar `data-ca-glide`,
 * and core CSS uses that flag to suppress the links' own hover fill so it
 * never paints twice.
 *
 * Hosts may render the span themselves
 * (`<span class="ca-navbar__glide" aria-hidden="true">`) so the class
 * stays in their Tailwind content; the behavior creates it when absent —
 * safelist the class then. One set of delegated listeners serves every
 * `.ca-navbar`, including ones a framework adds later. No-op during
 * server rendering and on devices that cannot hover.
 */
const NAVBAR = ".ca-navbar";
const LINK = ".ca-navbar__link";
const GLIDE = "ca-navbar__glide";

interface Glide {
  navbar: HTMLElement;
  el: HTMLElement;
  link: HTMLElement | null;
  shown: boolean;
}

if (typeof document !== "undefined" && matchMedia("(hover: hover)").matches) {
  const states = new WeakMap<HTMLElement, Glide>();

  const hide = (glide: Glide) => {
    glide.shown = false;
    glide.link = null;
    glide.el.removeAttribute("data-visible");
  };

  const place = (navbar: HTMLElement, link: HTMLElement) => {
    let glide = states.get(navbar);
    if (!glide) {
      const el =
        navbar.querySelector<HTMLElement>(`.${GLIDE}`) ??
        Object.assign(document.createElement("span"), { className: GLIDE });
      el.setAttribute("aria-hidden", "true");
      if (!el.isConnected) {
        const menu = navbar.querySelector<HTMLElement>(".ca-navbar__menu") ?? navbar;
        menu.appendChild(el);
      }
      glide = { navbar, el, link: null, shown: false };
      states.set(navbar, glide);
      navbar.setAttribute("data-ca-glide", "");
      new ResizeObserver(() => glide!.link && place(navbar, glide!.link)).observe(navbar);
    }
    const rect = link.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      hide(glide);
      return;
    }
    const container = (glide.el.offsetParent as HTMLElement) ?? navbar;
    const host = container.getBoundingClientRect();
    if (!glide.shown) glide.el.style.transition = "opacity 150ms ease";
    glide.el.style.translate = `${rect.left - host.left}px ${rect.top - host.top}px`;
    glide.el.style.inlineSize = `${rect.width}px`;
    glide.el.style.blockSize = `${rect.height}px`;
    glide.el.style.borderRadius = getComputedStyle(link).borderRadius;
    glide.link = link;
    if (!glide.shown) {
      void glide.el.offsetWidth;
      glide.el.style.transition = "";
      glide.shown = true;
    }
    glide.el.setAttribute("data-visible", "");
  };

  const findLink = (target: EventTarget | null): [HTMLElement, HTMLElement] | null => {
    const link = target instanceof Element ? target.closest<HTMLElement>(LINK) : null;
    const navbar = link?.closest<HTMLElement>(NAVBAR);
    return link && navbar ? [navbar, link] : null;
  };

  const leaving = (target: EventTarget | null, related: EventTarget | null): Glide | null => {
    const navbar = target instanceof Element ? target.closest<HTMLElement>(NAVBAR) : null;
    const glide = (navbar && states.get(navbar)) ?? null;
    return glide && !(related instanceof Node && navbar!.contains(related)) ? glide : null;
  };

  const track = (event: Event) => {
    const hit = findLink(event.target);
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
}

export {};
