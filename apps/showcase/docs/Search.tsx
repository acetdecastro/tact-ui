"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type Ref } from "react";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CornerDownLeftIcon,
  Dialog,
  IconButton,
  Kbd,
  KbdGroup,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "@tact-ui/react";
import { chooseTheme } from "../components/Appearance";
import { createSearch, destinations, type Destination, type SearchData } from "./search-index";

const actions = [
  { name: "Use system theme", theme: "system", Icon: MonitorIcon },
  { name: "Use light theme", theme: "light", Icon: SunIcon },
  { name: "Use dark theme", theme: "dark", Icon: MoonIcon },
] as const;

type Result = Destination | (typeof actions)[number];
interface SearchProps {
  searchData: SearchData;
  field: Ref<HTMLInputElement>;
  query: string;
  setQuery: (value: string) => void;
  close: (reason?: "fragment") => void;
}

function Search({ searchData, field, query, setQuery, close }: SearchProps) {
  const router = useRouter();
  const instructions = useId();
  const search = useMemo(
    () => createSearch<Result>([...destinations(searchData), ...actions]),
    [searchData],
  );
  const results = useMemo(() => search(query), [query, search]);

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
          aria-describedby={instructions}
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
      <span id={instructions} className="sr-only">
        Use the up and down arrows to move, Enter to select and Escape to close.
      </span>
      <div className="guide-shortcuts" aria-hidden="true">
        <span>
          <KbdGroup>
            <Kbd>
              <ArrowUpIcon size={16} />
            </Kbd>
            <Kbd>
              <ArrowDownIcon size={16} />
            </Kbd>
          </KbdGroup>
          Move
        </span>
        <span>
          <Kbd>
            <CornerDownLeftIcon size={16} />
          </Kbd>
          Select
        </span>
        <span>
          <Kbd>Esc</Kbd> Close
        </span>
      </div>
    </Autocomplete.Root>
  );
}

export function SearchDialog({ searchData }: { searchData: SearchData }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLButtonElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  useEffect(() => {
    function onSearch() {
      if (open) {
        setOpen(false);
        return;
      }
      const current = document.activeElement;
      origin.current =
        current instanceof HTMLElement && current !== document.body ? current : search.current;
      setQuery("");
      setOpen(true);
    }
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onSearch();
      }
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("tact-search", onSearch);
    const trigger = search.current;
    trigger?.setAttribute("aria-keyshortcuts", "Meta+K Control+K");
    return () => {
      trigger?.removeAttribute("aria-keyshortcuts");
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("tact-search", onSearch);
    };
  }, [open]);
  return (
    <Dialog
      title="Search tact-ui"
      open={open}
      onOpenChange={(value) => {
        if (value) {
          origin.current = search.current;
          setQuery("");
        }
        setOpen(value);
      }}
      initialFocus={field}
      finalFocus={() => {
        if (!origin.current) return false;
        return origin.current.isConnected ? origin.current : search.current;
      }}
      className="guide-search"
      trigger={
        <IconButton ref={search} aria-label="Search documentation">
          <SearchIcon />
        </IconButton>
      }
    >
      <Search
        searchData={searchData}
        field={field}
        query={query}
        setQuery={setQuery}
        close={(reason) => {
          // Native navigation focuses the fragment. Restoring focus on exit
          // would move it again to the fragment's first tabbable child.
          if (reason === "fragment") origin.current = null;
          setOpen(false);
        }}
      />
    </Dialog>
  );
}
