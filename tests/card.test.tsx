// @vitest-environment jsdom
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Heading,
} from "@tact-ui/react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(cleanup);

test("a small content-only card preserves native attributes, refs and custom classes", () => {
  const card = createRef<HTMLDivElement>();
  const content = createRef<HTMLDivElement>();
  render(
    <Card ref={card} size="sm" className="summary" role="group" aria-label="Progress">
      <CardContent ref={content} className="count">
        5 of 6
      </CardContent>
    </Card>,
  );
  const group = screen.getByRole("group", { name: "Progress" });
  expect(card.current).toBe(group);
  expect(group.dataset.slot).toBe("card");
  expect(group.dataset.size).toBe("sm");
  expect(group.classList).toContain("tact-card");
  expect(group.classList).toContain("summary");
  expect(group.childElementCount).toBe(1);
  expect(content.current).toBe(screen.getByText("5 of 6"));
  expect(content.current?.dataset.slot).toBe("card-content");
  expect(content.current?.classList).toContain("tact-card-content");
  expect(content.current?.classList).toContain("count");
});

test("a card keeps the heading level and leaves keyboard interaction to its controls", async () => {
  const user = userEvent.setup();
  const edit = vi.fn();
  const complete = vi.fn();
  const { container } = render(
    <Card>
      <CardHeader>
        <CardTitle>
          <Heading level={3}>
            <a href="/launch">Website launch</a>
          </Heading>
        </CardTitle>
        <CardDescription id="task">Approve final copy</CardDescription>
        <CardAction>
          <button type="button" onClick={edit}>
            Edit project
          </button>
        </CardAction>
      </CardHeader>
      <CardFooter>
        <button type="button" aria-describedby="task" onClick={complete}>
          Complete task
        </button>
      </CardFooter>
    </Card>,
  );
  expect(container.firstElementChild?.getAttribute("data-size")).toBe("default");
  const heading = screen.getByRole("heading", { level: 3, name: "Website launch" });
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("link", { name: "Website launch" }));
  expect(heading.contains(document.activeElement)).toBe(true);
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit project" }));
  await user.keyboard("{Enter}");
  expect(edit).toHaveBeenCalledOnce();
  expect(complete).not.toHaveBeenCalled();
  await user.tab();
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: "Complete task", description: "Approve final copy" }),
  );
  await user.keyboard(" ");
  expect(complete).toHaveBeenCalledOnce();
  await user.tab();
  expect(document.activeElement).toBe(document.body);
});
