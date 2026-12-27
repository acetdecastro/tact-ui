// @vitest-environment jsdom
import { Progress } from "@tact-ui/react";
import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, expect, test } from "vitest";

afterEach(cleanup);

test("continuous progress keeps the fill, value and ref in sync at either bound", () => {
  const ref = createRef<HTMLDivElement>();
  const bar = (value: number) => <Progress ref={ref} aria-label="Upload" value={value} />;
  const { rerender } = render(bar(35));
  const root = screen.getByRole("progressbar", { name: "Upload" });
  const fill = root.querySelector<HTMLElement>(".tact-progress-indicator");
  expect(ref.current).toBe(root);
  expect(root.getAttribute("aria-valuetext")).toBe("35%");
  expect(fill?.style.width).toBe("35%");
  rerender(bar(-5));
  expect(root.getAttribute("aria-valuenow")).toBe("0");
  expect(fill?.style.width).toBe("0%");
  rerender(bar(125));
  expect(root.hasAttribute("data-complete")).toBe(true);
  expect(root.getAttribute("aria-valuenow")).toBe("100");
  expect(fill?.style.width).toBe("100%");
});

test("segmented progress fills individual units and uses one track for larger totals", () => {
  const bar = (max: number) => (
    <Progress aria-label="Sections" variant="segmented" value={2.5} max={max} />
  );
  const { rerender } = render(bar(16));
  const root = screen.getByRole("progressbar", { name: "Sections" });
  const fills = () => root.querySelectorAll<HTMLElement>(".tact-progress-indicator");
  expect(fills()).toHaveLength(16);
  expect([...fills()].slice(0, 4).map((fill) => fill.style.width)).toEqual([
    "100%",
    "100%",
    "50%",
    "0%",
  ]);
  rerender(bar(17));
  expect(root.getAttribute("aria-valuemax")).toBe("17");
  expect(fills()).toHaveLength(1);
  rerender(bar(12.5));
  expect(fills()).toHaveLength(1);
  expect(fills()[0].style.width).toBe("20%");
});

test("unknown work omits aria-valuenow and never implies a count of completed steps", () => {
  render(<Progress aria-label="Syncing" variant="segmented" value={null} max={4} />);
  const root = screen.getByRole("progressbar", { name: "Syncing" });
  expect(root.hasAttribute("data-indeterminate")).toBe(true);
  expect(root.hasAttribute("aria-valuenow")).toBe(false);
  expect(root.querySelector(".tact-progress-step")).toBeNull();
});

test("custom artwork replaces the track and preserves the actual total beyond a goal", () => {
  render(
    <Progress aria-label="Reading" aria-valuetext="37 of 30 minutes" value={37} max={30}>
      <span aria-hidden="true">Bookmark</span>
    </Progress>,
  );
  const root = screen.getByRole("progressbar", { name: "Reading" });
  expect(root.contains(screen.getByText("Bookmark"))).toBe(true);
  expect(root.querySelector(".tact-progress-track")).toBeNull();
  expect(root.getAttribute("aria-valuenow")).toBe("30");
  expect(root.getAttribute("aria-valuetext")).toBe("37 of 30 minutes");
});
