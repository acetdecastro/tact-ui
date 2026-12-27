// @vitest-environment jsdom
import { Avatar } from "@tact-ui/react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test("Avatar names its root and derives initials from the first two words", () => {
  const ref = createRef<HTMLSpanElement>();
  const { rerender } = render(<Avatar ref={ref} className="profile" name="  éva  Díaz Cruz " />);
  const avatar = screen.getByRole("img", { name: "éva Díaz Cruz" });
  expect(ref.current).toBe(avatar);
  expect(avatar.classList.contains("profile")).toBe(true);
  expect(avatar.dataset.size).toBe("md");
  expect(avatar.textContent).toBe("ÉD");
  rerender(<Avatar name="海" size="lg" />);
  expect(avatar.dataset.size).toBe("lg");
  expect(avatar.textContent).toBe("海");
  rerender(<Avatar name="  " />);
  expect(screen.getByRole("img", { name: "Unknown" }).textContent).toBe("?");
});

test("Avatar can show custom content without repeating a visible name", () => {
  render(
    <a href="/team">
      <Avatar name="Team" size="sm" aria-hidden="true" fallback={<span>3</span>} />
      Team
    </a>,
  );
  expect(screen.getByRole("link", { name: "Team" }).textContent).toBe("3Team");
  expect(screen.queryByRole("img")).toBeNull();
});

test("Avatar keeps one accessible name while loading, replacing and failing an image", () => {
  const requests: HTMLImageElement[] = [];
  function MockImage() {
    const image = document.createElement("img");
    requests.push(image);
    return image;
  }
  vi.stubGlobal("Image", MockImage);
  const { rerender } = render(<Avatar name="Mia Santos" src="/mia.jpg" />);
  const avatar = screen.getByRole("img", { name: "Mia Santos" });
  expect(avatar.textContent).toBe("MS");
  fireEvent.load(requests[0]);
  expect(avatar.querySelector("img")?.getAttribute("src")).toBe("/mia.jpg");
  expect(avatar.textContent).toBe("");
  expect(screen.getAllByRole("img")).toEqual([avatar]);
  rerender(<Avatar name="Mia Santos" src="/missing.jpg" />);
  fireEvent.error(requests[1]);
  expect(avatar.querySelector("img")).toBeNull();
  expect(avatar.textContent).toBe("MS");
});
