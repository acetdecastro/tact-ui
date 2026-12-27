// React 19 callback ref. Keep the browser's native scrolling and hit testing.
// Directly paint the alpha because some engines skip transitions on scrollbar parts.
export function scrollbarRef(element: HTMLElement | null) {
  if (!element) return;
  const doc = element.ownerDocument;
  const view = doc.defaultView;
  if (!view?.matchMedia?.("(pointer: fine) and (forced-colors: none)").matches) return;

  const page = element === doc.documentElement;
  const target = page ? doc : element;
  const controller = new view.AbortController();
  const options = { passive: true, signal: controller.signal };
  const variable = "--tact-scrollbar-opacity";
  let opacity = 0;
  let visible = false;
  let hovering = false;
  let timer: number | undefined;
  let frame = 0;
  element.style.setProperty(variable, "0");

  const show = (next: boolean) => {
    if (visible === next) return;
    if (
      next &&
      element.scrollHeight <= element.clientHeight &&
      element.scrollWidth <= element.clientWidth
    )
      return;
    visible = next;
    view.cancelAnimationFrame(frame);
    const from = opacity;
    const to = next ? 1 : 0;
    const duration = view
      .getComputedStyle(element)
      .getPropertyValue(next ? "--tact-duration-press" : "--tact-duration-transition");
    const ms = Number.parseFloat(duration) * Math.abs(to - from);
    const start = view.performance.now();
    const paint = (now: number) => {
      const t = ms ? Math.min(1, Math.max(0, now - start) / ms) : 1;
      opacity = from + (to - from) * t * (2 - t);
      element.style.setProperty(variable, String(opacity));
      if (t < 1) frame = view.requestAnimationFrame(paint);
    };
    paint(start);
  };

  const activity = () => {
    view.clearTimeout(timer);
    show(true);
    timer = view.setTimeout(() => {
      timer = undefined;
      if (!hovering) show(false);
    }, 700);
  };

  const hover = (value: boolean) => {
    if (hovering === value) return;
    hovering = value;
    show(hovering || timer !== undefined);
  };

  const style = view.getComputedStyle(element);
  const overScrollbar = (event: PointerEvent) => {
    // A native scrollbar targets the scroller itself. Ignore links, options and other descendants.
    if (event.target !== element) return false;
    if (page) {
      const { clientX: x, clientY: y } = event;
      if (x < 0 || y < 0 || x >= view.innerWidth || y >= view.innerHeight) return false;
      return (
        x >= element.clientWidth ||
        y >= element.clientHeight ||
        (style.direction === "rtl" && x < view.innerWidth - element.clientWidth)
      );
    }

    // Offsets start inside the border. Only the space outside the client box is a track.
    const { offsetX: x, offsetY: y } = event;
    const width =
      element.offsetWidth - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
    const height =
      element.offsetHeight - parseFloat(style.borderTopWidth) - parseFloat(style.borderBottomWidth);
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    return (
      y >= element.clientHeight ||
      (style.direction === "rtl" ? x < width - element.clientWidth : x >= element.clientWidth)
    );
  };

  target.addEventListener("scroll", activity, options);
  element.addEventListener("pointermove", (event) => hover(overScrollbar(event)), options);
  // WebKit dispatches pointerleave when entering the viewport scrollbar.
  element.addEventListener("pointerleave", (event) => hover(page && overScrollbar(event)), options);
  view.addEventListener("blur", () => hover(false), options);

  return () => {
    controller.abort();
    view.clearTimeout(timer);
    view.cancelAnimationFrame(frame);
    element.style.removeProperty(variable);
  };
}
