// @vitest-environment jsdom
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@tact-ui/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);

test("a composed trigger labels its region, forwards refs and closes the preceding item", async () => {
  const user = userEvent.setup();
  const root = createRef<HTMLDivElement>();
  const trigger = createRef<HTMLButtonElement>();
  const panel = createRef<HTMLDivElement>();
  render(
    <Accordion ref={root} defaultValue={["overview"]}>
      <AccordionItem value="overview">
        <AccordionTrigger>Overview</AccordionTrigger>
        <AccordionPanel>Project status</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="reports">
        <AccordionTrigger ref={trigger} render={<button type="button" id="reports" />} headingLevel={2}>
          Reports
        </AccordionTrigger>
        <AccordionPanel ref={panel}>Monthly updates</AccordionPanel>
      </AccordionItem>
    </Accordion>,
  );
  const button = screen.getByRole("button", { name: "Reports", expanded: false });
  expect(root.current?.contains(button)).toBe(true);
  expect(trigger.current).toBe(button);
  expect(screen.getByRole("heading", { level: 2 }).contains(button)).toBe(true);
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(button);
  await user.keyboard("{Enter}");
  expect(screen.queryByText("Project status")).toBeNull();
  expect(screen.getByRole("region", { name: "Reports" })).toBe(panel.current);
  expect(button.getAttribute("aria-controls")).toBe(panel.current?.id);
  expect(panel.current?.getAttribute("aria-labelledby")).toBe("reports");
  await user.keyboard(" ");
  expect(document.activeElement).toBe(button);
  expect(screen.queryByRole("region")).toBeNull();
});

test("multiple sections can stay open and a disabled item cannot change the selection", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <Accordion multiple onValueChange={change}>
      {["Team", "Projects", "Billing"].map((name) => (
        <AccordionItem key={name} value={name} disabled={name === "Billing"}>
          <AccordionTrigger>{name}</AccordionTrigger>
          <AccordionPanel>{name} details</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>,
  );
  const [team, projects, billing] = screen.getAllByRole<HTMLButtonElement>("button");
  await user.click(team);
  await user.click(projects);
  expect(screen.getAllByRole("region")).toHaveLength(2);
  expect(billing.disabled).toBe(true);
  await user.click(billing);
  await user.click(team);
  expect(change.mock.calls.map(([values]) => values)).toEqual([
    ["Team"],
    ["Team", "Projects"],
    ["Projects"],
  ]);
  expect(screen.getByRole("region").textContent).toBe("Projects details");
});

test("controlled panels wait for the parent and keepMounted preserves edits when closed", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const view = (value: string[]) => (
    <Accordion value={value} onValueChange={change}>
      <AccordionItem value="notes">
        <AccordionTrigger>Notes</AccordionTrigger>
        <AccordionPanel keepMounted>
          <input aria-label="Draft" />
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
  const { rerender } = render(view(["notes"]));
  const input = screen.getByRole<HTMLInputElement>("textbox");
  await user.type(input, "Reading list");
  await user.click(screen.getByRole("button"));
  expect(change.mock.calls[0][0]).toEqual([]);
  expect(screen.getByRole("textbox")).toBe(input);
  rerender(view([]));
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(input.isConnected).toBe(true);
  rerender(view(["notes"]));
  expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("Reading list");
});

test("hiddenUntilFound lets browser search reveal a closed panel", () => {
  render(
    <Accordion hiddenUntilFound>
      <AccordionItem value="pack">
        <AccordionTrigger>Installation</AccordionTrigger>
        <AccordionPanel>Build the packages</AccordionPanel>
      </AccordionItem>
    </Accordion>,
  );
  const panel = screen.getByRole("region", { hidden: true });
  expect(panel.getAttribute("hidden")).toBe("until-found");
  expect(panel.hasAttribute("inert")).toBe(false);
  fireEvent(panel, new Event("beforematch"));
  expect(screen.getByRole("region", { name: "Installation" })).toBe(panel);
  expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("true");
});
