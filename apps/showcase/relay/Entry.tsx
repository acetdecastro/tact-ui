"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useDemo } from "../components/demo";
import { usePreviewLoad, WorkspacePreview } from "../components/ExampleLoading";
import { Auth } from "./Auth";
import { destination, relayHref } from "./links";
import type { Identity } from "./model";
import { useRelaySession } from "./session";

const RelayWorkspace = dynamic(() => import("./Relay").then((module) => module.RelayWorkspace));

export function RelayEntry(props: { fallback: ReactNode }) {
  const { sandbox } = useDemo("relay");
  return <Entry key={String(sandbox)} {...props} />;
}

function Entry({ fallback }: { fallback: ReactNode }) {
  const actions = useRelaySession();
  const { ready, session, signIn } = actions;
  const loading = usePreviewLoad("relay", { active: !!session });
  const query = useSearchParams();
  const [registration, setRegistration] = useState<Identity | null>(null);

  // Next commits a query change asynchronously. Wait before exposing the new workspace.
  useEffect(() => {
    if (registration && !query.size) {
      signIn(registration);
      setRegistration(null);
    }
  }, [registration, query, signIn]);

  if (!ready) return fallback;
  const route = session && destination(query, session.workspace);
  const current = !session
    ? "entry"
    : route?.view === "projects"
      ? `projects/${route.projectId}`
      : route?.view === "reports"
        ? `reports/${route.report.id}`
        : (route?.view ?? "overview");

  function enter(identity: Identity, registered: boolean) {
    if (registered && query.size) {
      setRegistration(identity);
      window.history.replaceState(null, "", relayHref);
    } else {
      signIn(identity);
    }
  }

  // Load the workspace concurrently with the optional demo delay.
  const preview = <WorkspacePreview collapsed={session?.collapsed} />;
  return (
    <Suspense fallback={preview}>
      <RouteFocus current={loading ? null : current} invalid={!!session && !route} />
      {session ? (
        <RelayWorkspace
          session={session}
          actions={actions}
          route={route ?? { view: "overview" }}
          current={current}
          preview={loading ? preview : null}
        />
      ) : (
        <Auth onEnter={enter} />
      )}
    </Suspense>
  );
}

// Keep the previous screen across sign-in and sign-out. Committing inside
// Suspense ensures the heading exists before the effect tries to focus it.
function RouteFocus({ current, invalid }: { current: string | null; invalid: boolean }) {
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (!current) return;
    if (invalid) window.history.replaceState(null, "", relayHref);
    if (previous.current && previous.current !== current) {
      window.scrollTo(0, 0);
      document.getElementById("relay-heading")?.focus({ preventScroll: true });
    }
    previous.current = current;
  }, [current, invalid]);
  return null;
}
