"use client";
import { usePathname } from "next/navigation";
import { GuideLink } from "./GuideLink";
import { useId, useState } from "react";
import { Button, CommandIcon, Dialog, Drawer, IconButton, MenuIcon, MonitorIcon } from "@tact-ui/react";
import { Appearance } from "../components/Appearance";
import { groups, sections, slug } from "./routes";

import type { SearchData } from "./search-index";
import { SearchDialog } from "./Search";

const pages = [
  ["/", "Introduction"],
  ["/docs/design-tokens", "Foundations"],
  ["/components", "Components"],
  ["/examples", "Examples"],
];

export function Navigation({ searchData }: { searchData: SearchData }) {
  const path = usePathname();
  const tileCutout = useId();
  const [mobile, setMobile] = useState(false);
  const nav = (
    <nav aria-label="Documentation">
      {pages.map(([href, name]) => (
        <GuideLink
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
        </GuideLink>
      ))}
    </nav>
  );
  return (
    <header className="guide-head">
      <div>
        <GuideLink href="/" className="tact-brand">
          <svg aria-hidden="true" viewBox="0 0 36 36" fill="currentColor">
            {/* Cut through both tiles as the front tile moves. */}
            <clipPath id={tileCutout}>
              <path
                className="tact-brand-front"
                clipRule="evenodd"
                d="M0 0H36V36H0Z M12 15a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z"
              />
            </clipPath>
            <g clipPath={`url(#${tileCutout})`}>
              <rect x="8" y="10" width="22" height="22" rx="6" opacity="0.28" />
              <rect className="tact-brand-front" x="4" y="4" width="22" height="22" rx="6" />
            </g>
          </svg>
          tact-ui
        </GuideLink>
        {nav}
        <div className="guide-actions">
          <SearchDialog searchData={searchData} />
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
          <Drawer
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
          </Drawer>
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
      aria-keyshortcuts="Meta+k Control+k"
      className="guide-keys"
      onClick={() => window.dispatchEvent(new Event("tact-search"))}
    >
      <span className="key-base" aria-hidden="true">
        <span className="key-face">
          <CommandIcon size={64} />
        </span>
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
    <nav aria-label={library ? "Component index" : "Guides"} className="guide-links tact-scrollbar">
      {Object.entries(source).map(([group, names]) => (
        <div key={group}>
          <p>{group}</p>
          {names.map((name) => (
            <GuideLink
              key={name}
              href={prefix + slug(name)}
              onClick={close}
              aria-current={path === prefix + slug(name) ? "page" : undefined}
            >
              {name}
            </GuideLink>
          ))}
        </div>
      ))}
    </nav>
  );
}
