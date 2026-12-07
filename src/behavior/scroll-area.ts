/**
 * Scroll area behavior for `ca-scroll-area` — Calaca's own scrollbar
 * renderer, no external library. The viewport scrolls natively (the core
 * hides the native bar); this script creates a `__scrollbar`/`__thumb` per
 * overflowing axis and a `__corner` when both axes overflow, keeps the thumb
 * size and position in sync, and maintains the `data-*` state
 * (`data-orientation`, `data-hovering`, `data-scrolling`,
 * `data-has-overflow-*`) and the `--scroll-area-overflow-*` variables the
 * `--fade` and `--gutter` modifiers read. Thumb dragging and clicking the
 * track scroll the viewport.
 *
 * Markup stays plain: a `__viewport` (focusable) around `__content`. The
 * parts appear only while an axis overflows and fade in on hover and scroll.
 * Importing it during server rendering is a no-op.
 */
const ROOT = ".ca-scroll-area";
const VIEWPORT = ":scope>.ca-scroll-area__viewport";
/** Minimum thumb length in px. */
const MIN_THUMB = 20;
/** How long `data-scrolling` stays set after the last scroll event. */
const HIDE_AFTER_MS = 600;

type Axis = "x" | "y";
const AXES = ["x", "y"] as const;

if (typeof document !== "undefined") {
  const mounted = new WeakSet<HTMLElement>();

  function mount(root: HTMLElement): void {
    if (mounted.has(root)) return;
    const viewport = root.querySelector<HTMLElement>(VIEWPORT);
    if (!viewport) return;
    mounted.add(root);

    const bars: Partial<Record<Axis, { bar: HTMLElement; thumb: HTMLElement }>> = {};
    let corner: HTMLElement | null = null;
    let hovering = false;
    let hideTimer = 0;

    const rtl = () => getComputedStyle(viewport).direction === "rtl";
    const scrollSize = (axis: Axis) => (axis === "y" ? viewport.scrollHeight : viewport.scrollWidth);
    const viewSize = (axis: Axis) => (axis === "y" ? viewport.clientHeight : viewport.clientWidth);
    // Normalized scroll position: positive toward the end on both axes and in rtl.
    const scrollPos = (axis: Axis) => (axis === "y" ? viewport.scrollTop : rtl() ? -viewport.scrollLeft : viewport.scrollLeft);
    const scrollTo = (axis: Axis, pos: number) => {
      if (axis === "y") viewport.scrollTop = pos;
      else viewport.scrollLeft = rtl() ? -pos : pos;
    };

    function flag(attr: string, on: boolean): void {
      for (const entry of Object.values(bars)) entry!.bar.toggleAttribute(attr, on);
    }

    const ensure = (axis: Axis): { bar: HTMLElement; thumb: HTMLElement } | undefined => {
      const has = scrollSize(axis) > viewSize(axis) + 1;
      viewport.toggleAttribute(`data-has-overflow-${axis}`, has);
      root.toggleAttribute(`data-has-overflow-${axis}`, has);
      let entry = bars[axis];
      if (has && !entry) {
        const bar = document.createElement("div");
        bar.className = "ca-scroll-area__scrollbar";
        bar.dataset.orientation = axis === "y" ? "vertical" : "horizontal";
        bar.toggleAttribute("data-hovering", hovering);
        const thumb = document.createElement("div");
        thumb.className = "ca-scroll-area__thumb";
        bar.append(thumb);
        root.append(bar);
        bars[axis] = entry = { bar, thumb };
      } else if (!has && entry) {
        entry.bar.remove();
        delete bars[axis];
      }
      return bars[axis];
    };

    function update(): void {
      const y = ensure("y");
      const x = ensure("x");
      if (y && x && !corner) {
        corner = document.createElement("div");
        corner.className = "ca-scroll-area__corner";
        root.append(corner);
      } else if ((!y || !x) && corner) {
        corner.remove();
        corner = null;
      }
      if (corner && y && x) {
        corner.style.width = `${y.bar.offsetWidth}px`;
        corner.style.height = `${x.bar.offsetHeight}px`;
      }
      for (const axis of AXES) {
        const entry = bars[axis];
        if (!entry) continue;
        const track = axis === "y" ? entry.bar.clientHeight : entry.bar.clientWidth;
        const length = Math.max(MIN_THUMB, (track * viewSize(axis)) / scrollSize(axis));
        const offset = Math.min(1, Math.max(0, scrollPos(axis) / (scrollSize(axis) - viewSize(axis)))) * (track - length);
        if (axis === "y") {
          entry.thumb.style.height = `${length}px`;
          entry.thumb.style.transform = `translateY(${offset}px)`;
        } else {
          entry.thumb.style.width = `${length}px`;
          entry.thumb.style.transform = `translateX(${rtl() ? -offset : offset}px)`;
        }
      }
      // Hidden content at each physical edge; the --fade masks read these.
      const yEnd = scrollSize("y") - viewSize("y") - scrollPos("y");
      const xStart = rtl() ? scrollSize("x") - viewSize("x") - scrollPos("x") : scrollPos("x");
      const xEnd = scrollSize("x") - viewSize("x") - xStart;
      const style = root.style;
      style.setProperty("--scroll-area-overflow-x-start", `${Math.max(0, xStart)}px`);
      style.setProperty("--scroll-area-overflow-x-end", `${Math.max(0, xEnd)}px`);
      style.setProperty("--scroll-area-overflow-y-start", `${Math.max(0, scrollPos("y"))}px`);
      style.setProperty("--scroll-area-overflow-y-end", `${Math.max(0, yEnd)}px`);
    }

    viewport.addEventListener(
      "scroll",
      () => {
        update();
        flag("data-scrolling", true);
        clearTimeout(hideTimer);
        hideTimer = window.setTimeout(() => flag("data-scrolling", false), HIDE_AFTER_MS);
      },
      { passive: true },
    );

    root.addEventListener("pointerenter", () => {
      hovering = true;
      flag("data-hovering", true);
    });
    root.addEventListener("pointerleave", () => {
      hovering = false;
      flag("data-hovering", false);
    });

    root.addEventListener("pointerdown", (event) => {
      const target = event.target as HTMLElement;
      for (const axis of AXES) {
        const entry = bars[axis];
        if (!entry) continue;
        if (target === entry.thumb) {
          event.preventDefault();
          entry.thumb.setPointerCapture(event.pointerId);
          entry.bar.setAttribute("data-scrolling", "");
          const start = axis === "y" ? event.clientY : event.clientX;
          const ratio = (scrollSize(axis) - viewSize(axis)) / (axis === "y" ? entry.bar.clientHeight : entry.bar.clientWidth);
          const startPos = scrollPos(axis);
          const move = (e: PointerEvent) => scrollTo(axis, startPos + ((axis === "y" ? e.clientY : e.clientX) - start) * ratio);
          const up = () => {
            entry.thumb.removeEventListener("pointermove", move);
            entry.bar.removeAttribute("data-scrolling");
          };
          entry.thumb.addEventListener("pointermove", move);
          entry.thumb.addEventListener("pointerup", up, { once: true });
          entry.thumb.addEventListener("pointercancel", up, { once: true });
          return;
        }
        if (target === entry.bar) {
          const rect = entry.thumb.getBoundingClientRect();
          const before = (axis === "y" ? event.clientY : event.clientX) < (axis === "y" ? rect.top : rect.left);
          scrollTo(axis, scrollPos(axis) + (before ? -1 : 1) * viewSize(axis));
          return;
        }
      }
    });

    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    const content = viewport.querySelector<HTMLElement>(":scope>.ca-scroll-area__content");
    if (content) observer.observe(content);
    update();
  }

  for (const root of document.querySelectorAll<HTMLElement>(ROOT)) mount(root);
  new MutationObserver((records) => {
    for (const { addedNodes } of records)
      for (const node of addedNodes)
        if (node instanceof HTMLElement) {
          if (node.matches(ROOT)) mount(node);
          for (const root of node.querySelectorAll<HTMLElement>(ROOT)) mount(root);
        }
  }).observe(document.documentElement, { childList: true, subtree: true });
}

// A module, so it can be imported for its side effect in typed code.
export {};
