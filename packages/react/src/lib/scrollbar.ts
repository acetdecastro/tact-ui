type Axis = "x" | "y";
type State = "idle" | "visible" | `hover-${Axis}` | `pressed-${Axis}`;

function paint(node: HTMLElement, state: State) {
  if (node.dataset.tactScroll !== state) node.dataset.tactScroll = state;
}

// Native scrollbar parts aren't DOM targets. Only measure the track when
// the pointer is over the scroller itself, never over a link or option.
function thumb(node: HTMLElement, x: number, y: number): Axis | undefined {
  const doc = node.ownerDocument;
  const page = node === doc.documentElement;
  const view = doc.defaultView;
  if (!view) return;
  const width = node.clientWidth;
  const height = node.clientHeight;
  const style = view.getComputedStyle(node);
  const rtl = style.direction === "rtl";
  if (!page) {
    const box = node.getBoundingClientRect();
    x = (x - box.left) * (node.offsetWidth / box.width) - node.clientLeft;
    y = (y - box.top) * (node.offsetHeight / box.height) - node.clientTop;
  }
  const grab = parseFloat(style.getPropertyValue("--tact-scrollbar-grab"));
  const vertical = rtl && !page ? x < 0 && x >= -grab : x >= width && x < width + grab;
  const horizontal = y >= height && y < height + grab;
  if (vertical === horizontal) return;

  const inset = parseFloat(style.getPropertyValue("--tact-track-inset"));
  const min = parseFloat(style.getPropertyValue("--tact-thumb-min"));
  const size = vertical ? height : width;
  const content = vertical ? node.scrollHeight : node.scrollWidth;
  if (content <= size) return;
  const track = size - 2 * inset;
  const length = Math.max(min, Math.round((track * size) / content));
  const offset = vertical ? node.scrollTop : Math.abs(node.scrollLeft);
  const start = inset + Math.round(((track - length) * offset) / (content - size));
  const point = vertical ? y : rtl ? width - x : x;
  if (point >= start && point < start + length) return vertical ? "y" : "x";
}

// One set of passive listeners per document, shared by portals and nested
// scrollports. Never capture a pointer or interfere with the native gesture.
function listen(doc: Document, view: Window & typeof globalThis) {
  const root = doc.documentElement;
  const controller = new view.AbortController();
  const options = { capture: true, passive: true, signal: controller.signal };
  const media = view.matchMedia("(hover: hover) and (pointer: fine) and (forced-colors: none)");
  const owners = new Map<HTMLElement, { count: number; added: boolean }>();
  let current: HTMLElement | null = null;
  let dragging = false;
  let pointer: { x: number; y: number } | undefined;
  let timer: number | undefined;
  let edge = 0;
  let delay = 0;

  function configure() {
    const style = view.getComputedStyle(root);
    edge = parseFloat(style.getPropertyValue("--tact-scrollbar-edge"));
    const time = style.getPropertyValue("--tact-scrollbar-delay").trim();
    delay = parseFloat(time) * (time.endsWith("ms") ? 1 : 1000);
  }

  function leave() {
    if (current && current !== root) {
      if (owners.has(current)) paint(current, "idle");
      else delete current.dataset.tactScroll;
    }
    pointer = undefined;
    current = null;
    if (owners.has(root)) paint(root, timer ? "visible" : "idle");
  }

  function reset() {
    dragging = false;
    view.clearTimeout(timer);
    timer = undefined;
    leave();
  }

  function atEdge(x: number, y: number) {
    const { innerWidth, innerHeight } = view;
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
    return (
      (x >= innerWidth - edge && root.scrollHeight > root.clientHeight) ||
      (y >= innerHeight - edge && root.scrollWidth > root.clientWidth)
    );
  }

  function update(event: PointerEvent) {
    if (!media.matches || event.pointerType === "touch") return;
    if (dragging) {
      // A release outside the window can go unreported. Recover on re-entry.
      if (event.type !== "pointermove" || (event.buttons & 1) !== 0) return;
      dragging = false;
    }
    const { clientX: x, clientY: y } = event;
    let target = event.target;
    if (event.type === "pointerout") {
      if (event.relatedTarget) return;
      // WebKit sends pointerout on entering the native viewport scrollbar.
      target = root;
    } else if (event.type === "pointerup") {
      // Native capture retargets pointerup to the old owner even outside it.
      target = doc.elementFromPoint(x, y) ?? root;
    }
    let node = target instanceof view.Element ? target.closest<HTMLElement>(".tact-scrollbar") : null;
    if (node && !owners.has(root) && !owners.has(node)) node = null;
    if (node === root && !atEdge(x, y)) node = null;
    if (current !== node) leave();
    if (!node) return;
    current = node;
    pointer = target === node || node === root ? { x, y } : undefined;
    const axis = pointer && thumb(node, x, y);
    if (axis && event.type === "pointerdown" && event.button === 0) {
      dragging = true;
      paint(node, `pressed-${axis}`);
    } else {
      paint(node, axis ? `hover-${axis}` : "visible");
    }
  }

  function release(event: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    update(event);
  }

  function scroll(event: Event) {
    if (!media.matches) return;
    const node = event.target === doc ? root : event.target;
    // A stationary pointer can stop hovering the thumb as the content moves.
    if (!dragging && current && node === current && pointer) {
      const axis = thumb(current, pointer.x, pointer.y);
      paint(current, axis ? `hover-${axis}` : "visible");
    }
    if (event.target !== doc || !owners.has(root)) return;
    if (!timer) {
      configure();
      if (current !== root) paint(root, "visible");
    }
    view.clearTimeout(timer);
    timer = view.setTimeout(() => {
      timer = undefined;
      if (current !== root) paint(root, "idle");
    }, delay);
  }

  doc.addEventListener("pointerover", update, options);
  doc.addEventListener("pointermove", update, options);
  doc.addEventListener("pointerout", update, options);
  doc.addEventListener("pointerdown", update, options);
  doc.addEventListener("pointerup", release, options);
  doc.addEventListener("pointercancel", reset, options);
  doc.addEventListener("scroll", scroll, options);
  view.addEventListener("blur", reset, { signal: controller.signal });
  media.addEventListener("change", reset, options);
  return {
    mount(node: HTMLElement) {
      const owner = owners.get(node) ?? { count: 0, added: !node.classList.contains("tact-scrollbar") };
      if (owner.count++ === 0) {
        owners.set(node, owner);
        if (owner.added) node.classList.add("tact-scrollbar");
        if (node === root) configure();
        paint(node, "idle");
      }
      return () => {
        if (--owner.count) return;
        if (node === root) reset();
        else if (node === current) {
          dragging = false;
          leave();
        }
        owners.delete(node);
        delete node.dataset.tactScroll;
        if (owner.added) node.classList.remove("tact-scrollbar");
        if (!owners.size) {
          controller.abort();
          listeners.delete(doc);
        }
      };
    },
  };
}

const listeners = new WeakMap<Document, ReturnType<typeof listen>>();

/** React 19 callback ref. Pass the document element explicitly to enable viewport activity. */
export function scrollbarRef(element: HTMLElement | null) {
  if (!element) return;
  const doc = element.ownerDocument;
  const view = doc.defaultView;
  if (!view?.matchMedia) {
    if (element.classList.contains("tact-scrollbar")) return;
    element.classList.add("tact-scrollbar");
    return () => element.classList.remove("tact-scrollbar");
  }
  let shared = listeners.get(doc);
  if (!shared) {
    shared = listen(doc, view);
    listeners.set(doc, shared);
  }
  return shared.mount(element);
}
