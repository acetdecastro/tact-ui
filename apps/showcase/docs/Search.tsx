"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useRouter } from "next/navigation";
import { useMemo, type Ref } from "react";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CornerDownLeftIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "@tact-ui/react";
import { chooseTheme } from "../components/Appearance";
import type { Destination } from "./catalog";

const actions = [
  { name: "Use system theme", theme: "system", Icon: MonitorIcon },
  { name: "Use light theme", theme: "light", Icon: SunIcon },
  { name: "Use dark theme", theme: "dark", Icon: MoonIcon },
] as const;

type Result = Destination | (typeof actions)[number];
function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}
function rank(item: Result, term: string) {
  const name = normalize(item.name);
  if (name === term) return 0;
  if ("group" in item && item.group === "Prop") {
    if (normalize(item.aliases ?? "") === term) return 1;
    return name.includes(term) ? 3 : 4;
  }
  if (name.startsWith(term)) return 1;
  if (name.includes(term)) return 2;
  if ("aliases" in item && item.aliases && normalize(item.aliases).includes(term)) return 3;
  return 4;
}

interface SearchProps {
  destinations: Destination[];
  field: Ref<HTMLInputElement>;
  query: string;
  setQuery: (value: string) => void;
  close: (reason?: "fragment") => void;
}

export function Search({ destinations, field, query, setQuery, close }: SearchProps) {
  const router = useRouter();
  const results = useMemo(() => {
    const term = normalize(query);
    const items: Result[] = [...destinations, ...actions];
    if (!term)
      return items.filter((item) => "theme" in item || !["Prop", "Token", "Icon"].includes(item.group));
    return items
      .map((item) => ({ item, score: rank(item, term) }))
      .filter(({ score }) => score < 4)
      .sort((a, b) => a.score - b.score)
      .map(({ item }) => item);
  }, [query, destinations]);

  function select(item: Result) {
    if ("theme" in item) {
      close();
      chooseTheme(item.theme);
      return;
    }
    const [path, fragment] = item.href.split("#");
    // Native fragment navigation moves the keyboard starting point and
    // paints :target. History pushState scrolls but omits those two steps.
    if (fragment) {
      close("fragment");
      window.location.assign(item.href);
    } else {
      close();
      router.push(path);
    }
  }

  return (
    <Autocomplete.Root<Result>
      inline
      open
      autoHighlight="always"
      keepHighlight
      items={results}
      filter={null}
      value={query}
      onValueChange={(text, details) => {
        if (details.reason !== "item-press") setQuery(text);
      }}
      itemToStringValue={(item) => item.name}
    >
      <div className="tact-input-wrap">
        <span className="tact-input-leading">
          <SearchIcon />
        </span>
        <Autocomplete.Input
          className="tact-input"
          ref={field}
          aria-label="Search documentation"
          placeholder="Find a guide, prop, token or icon"
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing) close();
          }}
        />
      </div>
      <div className="guide-results tact-scrollbar">
        <Autocomplete.Empty className="guide-search-empty">
          No matches. Try “Button” or “Folio”.
        </Autocomplete.Empty>
        <Autocomplete.List aria-label="Search results">
          {(item: Result, index) => (
            <Autocomplete.Item
              className="guide-result"
              key={item.name}
              value={item}
              index={index}
              onClick={() => select(item)}
            >
              <span>{item.name}</span>
              <small>{"theme" in item ? "Appearance" : item.group}</small>
              {"theme" in item ? <item.Icon size={16} /> : <ArrowRightIcon size={16} />}
            </Autocomplete.Item>
          )}
        </Autocomplete.List>
      </div>
      <div className="guide-shortcuts" aria-hidden="true">
        <span>
          <ArrowUpIcon size={16} />
          <ArrowDownIcon size={16} /> Move
        </span>
        <span>
          <CornerDownLeftIcon size={16} /> Select
        </span>
        <span>Esc Close</span>
      </div>
    </Autocomplete.Root>
  );
}
