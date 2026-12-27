// @vitest-environment jsdom
import { Button, Collapsible, CollapsibleIndicator } from "@tact-ui/react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);

test("a composed trigger opens its own panel by keyboard and keeps both refs", async () => {
  const user = userEvent.setup();
  const root = createRef<HTMLDivElement>();
  const trigger = createRef<HTMLButtonElement>();
  render(
    <Collapsible
      ref={root}
      trigger={
        <Button ref={trigger} variant="ghost">
          Reports <CollapsibleIndicator />
        </Button>
      }
    >
      <a href="/health">Project health</a>
    </Collapsible>,
  );

  const button = screen.getByRole("button", { name: "Reports", expanded: false });
  expect(trigger.current).toBe(button);
  expect(root.current?.contains(button)).toBe(true);
  expect(screen.queryByText("Project health")).toBeNull();
  await user.tab();
  await user.keyboard("{Enter}");
  const link = screen.getByRole("link", { name: "Project health" });
  expect(document.getElementById(button.getAttribute("aria-controls") ?? "")?.contains(link)).toBe(true);
  await user.tab();
  expect(document.activeElement).toBe(link);
  await user.tab({ shift: true });
  await user.keyboard(" ");
  expect(document.activeElement).toBe(button);
  expect(button.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText("Project health")).toBeNull();
});

test("keepMounted preserves the field value and removes it from keyboard navigation", async () => {
  const user = userEvent.setup();
  render(
    <Collapsible defaultOpen keepMounted trigger={<Button>Details</Button>}>
      <input aria-label="Title" />
    </Collapsible>,
  );
  const input = screen.getByRole<HTMLInputElement>("textbox");
  const button = screen.getByRole("button", { expanded: true });
  await user.type(input, "New launch");
  await user.click(button);
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(input.isConnected).toBe(true);
  await user.tab();
  expect(document.activeElement).not.toBe(input);
  await user.click(button);
  expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("New launch");
});

test("a controlled panel waits for the new value and ignores a disabled trigger", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const view = (open: boolean, disabled = false) => (
    <Collapsible
      open={open}
      onOpenChange={change}
      disabled={disabled}
      trigger={<Button>Details</Button>}
    >
      Due today
    </Collapsible>
  );
  const { rerender } = render(view(false));
  const button = screen.getByRole<HTMLButtonElement>("button");
  await user.click(button);
  expect(change.mock.calls[0][0]).toBe(true);
  expect(screen.queryByText("Due today")).toBeNull();
  rerender(view(true, true));
  expect(button.disabled).toBe(true);
  await user.click(button);
  expect(change).toHaveBeenCalledTimes(1);
  expect(button.getAttribute("aria-expanded")).toBe("true");
});
