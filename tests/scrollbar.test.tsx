// @vitest-environment jsdom
import { scrollbarRef } from "@tact-ui/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const root = document.documentElement;

function DocumentScrollbar() {
  useEffect(() => scrollbarRef(root), []);
  return null;
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => Object.assign(new EventTarget(), { matches: true }));
  root.style.setProperty("--tact-scrollbar-delay", "400ms");
});

afterEach(() => {
  cleanup();
  root.style.removeProperty("--tact-scrollbar-delay");
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("a component ref adds only its own class and leaves the host document alone", () => {
  const original = root.getAttribute("class");
  const view = render(<nav ref={scrollbarRef} className="host" />);
  const nav = screen.getByRole("navigation");
  expect(nav.classList.contains("tact-scrollbar")).toBe(true);
  fireEvent.pointerOver(nav);
  expect(nav.dataset.tactScroll).toBe("visible");
  fireEvent.scroll(document);
  fireEvent.pointerMove(root, { clientX: window.innerWidth - 1 });
  expect(root.getAttribute("class")).toBe(original);
  expect(root.dataset.tactScroll).toBeUndefined();
  view.unmount();
  expect(nav.className).toBe("host");
  expect(nav.dataset.tactScroll).toBeUndefined();
});

test("cleanup preserves a supplied class and stops responding to pointer events", () => {
  render(<nav className="tact-scrollbar" />);
  const nav = screen.getByRole("navigation");
  const dispose = scrollbarRef(nav);
  fireEvent.pointerOver(nav);
  expect(nav.dataset.tactScroll).toBe("visible");
  dispose?.();
  fireEvent.pointerOver(nav);
  expect(nav.className).toBe("tact-scrollbar");
  expect(nav.dataset.tactScroll).toBeUndefined();
});

test.each([0, 1])("viewport ownership lasts through the first cleanup (owner %i)", (first) => {
  const owners = [render(<DocumentScrollbar />), render(<DocumentScrollbar />)];
  owners[first].unmount();
  expect(root.classList.contains("tact-scrollbar")).toBe(true);
  root.scrollLeft += 20;
  fireEvent.scroll(document);
  expect(root.dataset.tactScroll).toBe("visible");
  owners[1 - first].unmount();
  expect(root.classList.contains("tact-scrollbar")).toBe(false);
  expect(root.dataset.tactScroll).toBeUndefined();
});

test("unmounting the viewport cancels its timer and ignores later scrolls", () => {
  const view = render(<DocumentScrollbar />);
  vi.useFakeTimers();
  fireEvent.scroll(document);
  expect(vi.getTimerCount()).toBe(0);
  root.scrollLeft += 20;
  fireEvent.scroll(document);
  expect(vi.getTimerCount()).toBe(1);
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
  fireEvent.scroll(document);
  vi.runAllTimers();
  expect(root.dataset.tactScroll).toBeUndefined();
});

test("a missed release or unmount during a thumb drag frees the remaining scrollports", () => {
  const view = render(<nav ref={scrollbarRef} />);
  const nav = screen.getByRole("navigation");
  const other = render(<aside ref={scrollbarRef} />).getByRole("complementary");
  // jsdom has no layout engine. Supply the bounds of a 100px scrollport and 11px gutter.
  Object.defineProperties(nav, {
    clientWidth: { value: 100 },
    clientHeight: { value: 100 },
    offsetWidth: { value: 111 },
    offsetHeight: { value: 100 },
    scrollHeight: { value: 200 },
    getBoundingClientRect: { value: () => new DOMRect(0, 0, 111, 100) },
  });
  nav.style.setProperty("--tact-scrollbar-grab", "11px");
  nav.style.setProperty("--tact-track-inset", "4px");
  nav.style.setProperty("--tact-thumb-min", "36px");
  fireEvent.pointerDown(nav, { button: 0, clientX: 104, clientY: 15 });
  expect(nav.dataset.tactScroll).toBe("pressed-y");
  fireEvent.pointerMove(other, { buttons: 1 });
  expect(nav.dataset.tactScroll).toBe("pressed-y");
  fireEvent.pointerMove(other, { buttons: 0 });
  expect(other.dataset.tactScroll).toBe("visible");
  expect(nav.dataset.tactScroll).toBe("idle");
  fireEvent.pointerDown(nav, { button: 0, clientX: 104, clientY: 15 });
  expect(nav.dataset.tactScroll).toBe("pressed-y");
  view.unmount();
  fireEvent.pointerOver(other);
  expect(nav.dataset.tactScroll).toBeUndefined();
  expect(other.dataset.tactScroll).toBe("visible");
});

test("scroll activity respects local delays, hover and unmount independently", () => {
  vi.useFakeTimers();
  const view = render(<nav ref={scrollbarRef}><aside ref={scrollbarRef} /></nav>);
  const outer = screen.getByRole("navigation");
  const inner = screen.getByRole("complementary");
  outer.style.setProperty("--tact-scrollbar-delay", "0.2s");
  inner.style.setProperty("--tact-scrollbar-delay", "400ms");
  fireEvent.scroll(inner);
  expect(outer.dataset.tactScroll).toBe("idle");
  fireEvent.scroll(outer);
  vi.advanceTimersByTime(200);
  expect(outer.dataset.tactScroll).toBe("idle");
  expect(inner.dataset.tactScroll).toBe("visible");
  fireEvent.scroll(inner);
  vi.advanceTimersByTime(399);
  expect(inner.dataset.tactScroll).toBe("visible");
  fireEvent.pointerOver(inner);
  vi.advanceTimersByTime(1);
  expect(inner.dataset.tactScroll).toBe("visible");
  fireEvent.pointerOver(outer);
  expect(inner.dataset.tactScroll).toBe("idle");
  fireEvent.scroll(inner);
  view.unmount();
  expect(vi.getTimerCount()).toBe(0);
});
