import { expect, test } from "vitest";
import { createSearch, destinations } from "../apps/showcase/docs/search-index";

test("guide search expands compact entries and ranks aliases without losing catalog order", () => {
  const pages = [
    { name: "IconButton", href: "/components/icon-button", group: "Actions" },
    { name: "Button", href: "/components/button", group: "Actions" },
    { name: "Dialog", href: "/components/dialog", group: "Overlays", aliases: "DialogClose" },
  ];
  const entries = destinations({
    pages,
    components: [
      { name: "Button", href: "/components/button", props: ["disabled", "loading"] },
      { name: "Table", href: "/components/table", props: ["TableSortHead.onSort"] },
    ],
    tokens: ["color.text.primary"],
    icons: ["ButtonIcon"],
  });
  const theme = { name: "Use light theme", theme: "light" };
  const search = createSearch([...entries, theme]);
  expect(search("  -- ")).toEqual([...pages, theme]);
  expect(search("BUTTON").map(({ name }) => name)).toEqual([
    "Button",
    "ButtonIcon",
    "IconButton",
    "Button · disabled",
    "Button · loading",
  ]);
  expect(search("dialog close")).toEqual([pages[2]]);
  expect(search("on sort")).toMatchObject([
    { name: "TableSortHead · onSort", href: "/components/table#props" },
  ]);
  expect(search("--tact-color-text-primary")).toMatchObject([
    { href: "/docs/design-tokens#color.text.primary" },
  ]);
  expect(search("buttonicon")).toMatchObject([{ href: "/docs/iconography#ButtonIcon" }]);
  expect(search("light")).toEqual([theme]);
  expect(search("no such entry")).toEqual([]);
});

test("queries reuse indexed names and aliases", () => {
  let reads = 0;
  const item = {
    get name() {
      reads++;
      return "Avatar";
    },
    get aliases() {
      reads++;
      return "photo";
    },
  };
  const search = createSearch([item]);
  const indexed = reads;
  for (const term of ["a", "av", "ava", "photo"]) expect(search(term)[0]).toBe(item);
  expect(reads).toBe(indexed);
});
