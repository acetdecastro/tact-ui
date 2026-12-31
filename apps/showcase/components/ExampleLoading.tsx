"use client";
import Link, { useLinkStatus } from "next/link";
import { useEffect, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { Skeleton, Stack } from "@tact-ui/react";
import { useDemo, type Product } from "./demo";

// Only delay the first dataset. Changes to records and simulation settings must not
// restart a load, and leaving the page must cancel the timer.
export function usePreviewLoad(
  product: Product,
  { active = true, skip = false }: { active?: boolean; skip?: boolean } = {},
) {
  const { previewLoads } = useDemo(product);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!active) {
      setLoaded(false);
      return;
    }
    if (!previewLoads || skip) {
      setLoaded(true);
      return;
    }
    if (loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), 1000);
    return () => window.clearTimeout(timer);
  }, [active, loaded, previewLoads, skip]);
  return active && previewLoads && !skip && !loaded;
}

type View = "reader" | "dashboard" | "invoices";

function Rows({ books = false }: { books?: boolean }) {
  return (
    <Stack gap="lg">
      {["48%", "65%", "51%"].map((width) => (
        <div className="flex items-center gap-4" key={width}>
          {books && <Skeleton shape="block" width="3rem" height="4rem" />}
          <div className="min-w-0 flex-1">
            <Stack gap="sm">
              <Skeleton width={width} />
              <Skeleton width="30%" height="0.75rem" />
            </Stack>
          </div>
          <Skeleton width="15%" />
        </div>
      ))}
    </Stack>
  );
}
function Totals() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {["first", "second", "third"].map((key) => (
        <Stack gap="sm" key={key}>
          <Skeleton width="62%" />
          <Skeleton shape="block" height="2rem" width="85%" />
        </Stack>
      ))}
    </div>
  );
}
function InvoiceRows() {
  return (
    <Stack gap="xl">
      <div className="flex items-center gap-4">
        <Skeleton shape="block" width="min(22rem,60%)" />
        <Skeleton className="ms-auto" shape="block" width="18%" />
        <Skeleton shape="circle" />
      </div>
      <div className="flex gap-2 justify-end max-[44rem]:hidden">
        {["filters", "views", "columns", "select"].map((item) => (
          <Skeleton key={item} width="min(20%,5rem)" height="2rem" />
        ))}
      </div>
      <div className="flex items-center gap-3 min-[44rem]:hidden">
        <Skeleton className="me-auto" width="22%" />
        {["issued", "due", "amount"].map((item) => (
          <Skeleton key={item} width="15%" />
        ))}
      </div>
      {["60%", "80%", "44%", "67%", "55%", "74%"].map((width) => (
        <div
          key={width}
          className="grid grid-cols-[1fr_2fr_1fr] sm:grid-cols-[1fr_2fr_1fr_1fr_1fr_1fr] items-center gap-4"
        >
          <Skeleton width="70%" />
          <Skeleton width={width} />
          <div className="hidden sm:block">
            <Skeleton width="80%" />
          </div>
          <div className="hidden sm:block">
            <Skeleton width="80%" />
          </div>
          <div className="hidden sm:block">
            <Skeleton width="55%" />
          </div>
          <Skeleton className="ms-auto" width="75%" />
        </div>
      ))}
    </Stack>
  );
}
function Placeholder({ view }: { view: View }) {
  if (view === "invoices")
    return (
      <Stack gap="xl">
        <Totals />
        <InvoiceRows />
      </Stack>
    );
  return (
    <Stack gap="xl">
      {view === "reader" ? (
        <div className="grid justify-items-center gap-5 pt-8">
          <Skeleton width="45%" />
          <Skeleton width="34%" shape="block" height="4rem" />
          <Skeleton width="26%" />
          <Skeleton width="73%" shape="block" height="clamp(4rem, 10vw, 9rem)" />
          <Skeleton width="10rem" shape="block" />
        </div>
      ) : (
        <>
          <Totals />
          <div className="grid sm:grid-cols-[1.8fr_1fr] gap-6">
            <Stack gap="lg">
              <Skeleton width="42%" height="1.5rem" />
              <Skeleton shape="block" height="12rem" />
            </Stack>
            <Stack gap="lg">
              <Skeleton width="52%" height="1.5rem" />
              <div className="flex items-center gap-5">
                <Skeleton shape="circle" width="48%" />
                <div className="flex-1">
                  <Rows />
                </div>
              </div>
            </Stack>
          </div>
        </>
      )}
      <Skeleton width="28%" height="1.5rem" />
      <Rows books={view === "reader"} />
    </Stack>
  );
}

export function DataPreview({ view, skip }: { view: View; skip?: boolean }) {
  const loading = usePreviewLoad(view === "reader" ? "folio" : "ledger", { skip });
  if (!loading) return null;
  return (
    <div className="data-preview">
      <div className="sr-only" role="status">
        {view === "reader"
          ? "Loading reading sessions"
          : view === "dashboard"
            ? "Loading overview"
            : "Loading invoices"}
      </div>
      <div className="data-preview-content" aria-busy="true">
        <Placeholder view={view} />
      </div>
    </div>
  );
}

export function WorkspacePreview({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className="relay-shell" data-collapsed={collapsed}>
      <div className="relay-sidebar" aria-hidden="true">
        <Stack gap="xl">
          <Skeleton shape="block" width="85%" />
          <Skeleton width="65%" />
          <Skeleton width="75%" />
          <Skeleton width="55%" />
          <Skeleton width="70%" />
        </Stack>
      </div>
      <main id="main" className="relay-main">
        <div className="sr-only" role="status">
          Loading workspace
        </div>
        <div aria-busy="true">
          <Stack gap="xl">
            <Skeleton width="22%" />
            <Skeleton width="48%" shape="block" />
            <Totals />
            <div className="grid sm:grid-cols-2 gap-6">
              <Stack gap="lg">
                <Skeleton width="36%" height="1.5rem" />
                <Skeleton shape="block" height="11rem" />
              </Stack>
              <Rows />
            </div>
            <Rows />
          </Stack>
        </div>
      </main>
    </div>
  );
}

// Cover real Next.js navigation latency before the destination mounts.
export function ExampleLink({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props}>
      {children}
      <ExampleLoading href={String(props.href)} />
    </Link>
  );
}
function ExampleLoading({ href }: { href: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  const view = href.split("?")[0].split("/").pop();
  const folio = view === "reader" || view === "marketing";
  return createPortal(
    <div style={{ position: "fixed", inset: 0, background: "var(--tact-color-canvas)", zIndex: 10 }}>
      <section
        aria-label={folio ? "Loading Folio" : "Loading Ledger"}
        aria-busy="true"
        style={{
          width: "90%",
          maxWidth: folio ? "46rem" : "84rem",
          marginInline: "auto",
          paddingBlock: "var(--tact-space-6)",
        }}
      >
        <Stack gap="xl">
          <div className="flex items-center justify-between">
            <Skeleton width="6rem" height="1.5rem" />
            <Skeleton shape="circle" />
          </div>
          {view === "marketing" ? (
            <>
              <Skeleton shape="block" width="56%" height="4rem" />
              <Skeleton width="72%" />
              <Skeleton shape="block" height="16rem" />
            </>
          ) : (
            <Placeholder view={view === "reader" || view === "dashboard" ? view : "invoices"} />
          )}
        </Stack>
      </section>
    </div>,
    document.body,
  );
}
