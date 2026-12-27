"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import {
  ArrowRightIcon,
  Button,
  Dialog,
  IconButton,
  MenuIcon,
  MonitorIcon,
  SearchIcon,
  TextInput,
  scrollbarRef,
} from "@tact-ui/react";
import { Appearance } from "../components/Appearance";
import { groups, links, sections, slug } from "./routes";

const pages = [
  ["/", "Introduction"],
  ["/docs/design-tokens", "Foundations"],
  ["/components", "Components"],
  ["/examples", "Examples"],
];

export function Navigation() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLButtonElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  useEffect(() => {
    function onSearch() {
      const current = document.activeElement;
      origin.current = current instanceof HTMLElement && current !== document.body ? current : null;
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
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("tact-search", onSearch);
    };
  }, []);
  const term = query.toLowerCase().replace(/[\s-]/g, "");
  const results = links.filter((item) => item.name.toLowerCase().replaceAll(" ", "").includes(term));
  const nav = (
    <nav aria-label="Documentation">
      {pages.map(([href, name]) => (
        <Link
          key={href}
          className="guide-nav-link"
          href={href}
          onClick={() => setMobile(false)}
          aria-current={
            (href === "/" ? path === "/" : path.startsWith(`/${href.split("/")[1]}`))
              ? "page"
              : undefined
          }
        >
          {name}
        </Link>
      ))}
    </nav>
  );
  return (
    <header className="guide-head">
      <div>
        <Link href="/" className="tact-brand">
          <svg aria-hidden="true" viewBox="0 0 36 36" fill="currentColor">
            <path d="M3 11H13V3H23V11H33V20H23V25Q23 29 32 26V34Q13 38 13 25V20H3Z" />
          </svg>
          tact-ui
        </Link>
        {nav}
        <div className="guide-actions">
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
            finalFocus={() => (origin.current?.isConnected ? origin.current : search.current)}
            className="guide-search"
            trigger={
              <IconButton
                ref={search}
                aria-label="Search documentation"
                aria-keyshortcuts="Meta+K Control+K"
              >
                <SearchIcon />
              </IconButton>
            }
          >
            <TextInput
              aria-label="Search documentation"
              placeholder="Search components, guides and examples"
              ref={field}
              value={query}
              onValueChange={setQuery}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.parentElement?.querySelector("a")?.click();
              }}
            />
            <div ref={scrollbarRef} className="guide-results tact-scrollbar">
              {results.map((item) => (
                <Link key={item.href} onClick={() => setOpen(false)} href={item.href}>
                  {item.name}
                  <ArrowRightIcon size={16} />
                </Link>
              ))}
              {!results.length && <p role="status">No matches. Try “Button” or “Folio”.</p>}
            </div>
          </Dialog>
          <Dialog
            title="Display settings"
            trigger={
              <IconButton aria-label="Appearance">
                <MonitorIcon />
              </IconButton>
            }
          >
            <Appearance />
          </Dialog>
          <Dialog
            title="Navigation"
            open={mobile}
            onOpenChange={setMobile}
            trigger={
              <IconButton className="mobile-guide" aria-label="Open navigation">
                <MenuIcon />
              </IconButton>
            }
          >
            <div className="guide-mobile-links">
              {nav}
              <GuideLinks close={() => setMobile(false)} />
            </div>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
export function SearchKeys() {
  return (
    <Button
      variant="ghost"
      aria-label="Search with Command K or Control K"
      className="guide-keys"
      onClick={() => window.dispatchEvent(new Event("tact-search"))}
    >
      <span className="key-base" aria-hidden="true">
        <span className="key-face">⌘</span>
      </span>
      <span className="key-base" aria-hidden="true">
        <span className="key-face">K</span>
      </span>
    </Button>
  );
}
export function GuideLinks({ close }: { close?: () => void }) {
  const path = usePathname();
  const library = path.startsWith("/components");
  const source = library ? groups : sections;
  const prefix = library ? "/components/" : "/docs/";
  return (
    <nav
      ref={scrollbarRef}
      aria-label={library ? "Component index" : "Guides"}
      className="guide-links tact-scrollbar"
    >
      {Object.entries(source).map(([group, names]) => (
        <div key={group}>
          <p>{group}</p>
          {names.map((name) => (
            <Link
              key={name}
              href={prefix + slug(name)}
              onClick={close}
              aria-current={path === prefix + slug(name) ? "page" : undefined}
            >
              {name}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
