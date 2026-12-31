// @vitest-environment jsdom
import { Kbd, KbdGroup } from "@tact-ui/react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, expect, test } from "vitest";

afterEach(cleanup);

test("key hints preserve native kbd elements and refs without adding tab stops", async () => {
  const user = userEvent.setup();
  const group = createRef<HTMLElement>();
  const key = createRef<HTMLElement>();
  render(
    <>
      <KbdGroup ref={group} className="shortcut" id="hint">
        <Kbd ref={key} className="modifier">
          Ctrl
        </Kbd>
        +<Kbd>Enter</Kbd>
      </KbdGroup>
      <button type="button" aria-describedby="hint">
        Count words
      </button>
    </>,
  );
  expect(group.current?.tagName).toBe("KBD");
  expect(group.current?.classList).toContain("tact-kbd-group");
  expect(group.current?.classList).toContain("shortcut");
  expect(key.current).toBe(screen.getByText("Ctrl"));
  expect(key.current?.tagName).toBe("KBD");
  expect(key.current?.parentElement).toBe(group.current);
  expect(key.current?.classList).toContain("tact-kbd");
  expect(key.current?.classList).toContain("modifier");
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole("button", { description: /Ctrl.*Enter/ }));
});
