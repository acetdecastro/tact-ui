"use client";
import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { createPortal } from "react-dom";
import { Skeleton, Stack } from "@tact-ui/react";

// Keep server-rendered pages readable without a script to reveal streamed content.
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
          {folio ? (
            <div className="grid justify-items-center gap-5">
              <Skeleton shape="block" width="56%" height="4rem" />
              <Skeleton width="72%" />
              <Skeleton shape="block" height={view === "marketing" ? "16rem" : "5rem"} />
            </div>
          ) : (
            <>
              <Skeleton width="40%" height="2.5rem" />
              <div className="grid grid-cols-3 gap-4">
                {["paid", "open", "late"].map((key) => (
                  <Stack gap="sm" key={key}>
                    <Skeleton width="60%" />
                    <Skeleton height="2rem" />
                  </Stack>
                ))}
              </div>
              {view === "dashboard" && <Skeleton shape="block" height="14rem" />}
            </>
          )}
          {view !== "marketing" &&
            ["48%", "65%", "51%"].map((width) => (
              <div className="flex items-center gap-4" key={width}>
                {folio && <Skeleton shape="block" width="3rem" height="4rem" />}
                <Skeleton width={width} />
                <Skeleton className="ms-auto" width="16%" />
              </div>
            ))}
        </Stack>
      </section>
    </div>,
    document.body,
  );
}
