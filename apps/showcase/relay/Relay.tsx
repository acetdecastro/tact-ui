"use client";

import { Notice, ToastProvider, UndoIcon, useToast } from "@tact-ui/react";
import { useSearchParams } from "next/navigation";
import { type RefObject, useEffect, useRef, useState } from "react";
import { Auth } from "./Auth";
import { useEditors } from "./Editors";
import { type Destination, destination, relayHref } from "./links";
import { type Change, type Identity, type Session, type Task, TODAY } from "./model";
import { Overview } from "./Overview";
import { Projects } from "./Projects";
import { Reports } from "./Reports";
import { Sidebar } from "./Sidebar";
import { useRelaySession } from "./session";
import { Tasks } from "./Tasks";

const sampleDate = new Date(TODAY).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function focusAfterChange(id: string) {
  requestAnimationFrame(() => {
    (document.getElementById(id) ?? document.getElementById("relay-heading"))?.focus();
  });
}

type ChangeToast = { id: string; item: string };

function Workspace({
  session,
  route,
  actions,
  lastToast,
}: {
  session: Session;
  route: Destination;
  actions: ReturnType<typeof useRelaySession>;
  lastToast: RefObject<ChangeToast | null>;
}) {
  const { workspace } = session;
  const toast = useToast();
  function undo() {
    if (lastToast.current) toast.close(lastToast.current.id);
    lastToast.current = null;
    const target = actions.undo();
    if (target) focusAfterChange(target);
  }

  function save(
    change: Change,
    message: string,
    target: string,
    tone: "success" | "information" = "success",
  ) {
    actions.change(change, message, target);
    const record = change.kind === "project" ? change.project : change.task;
    const item = `${change.kind}-${record.id}`;
    const previous = lastToast.current;
    // Only the latest change can be undone. Keep earlier confirmations on their original timers.
    if (previous && previous.item !== item) {
      toast.update(previous.id, { actionProps: undefined });
    }
    const id = toast.add({
      id: previous?.item === item ? previous.id : undefined,
      tone,
      title: message,
      description: "name" in record ? record.name : record.title,
      actionProps: {
        onClick: undo,
        children: (
          <>
            <UndoIcon size={16} /> Undo
          </>
        ),
      },
    });
    lastToast.current = { id, item };
  }

  const { dialogs, editProject, editTask } = useEditors(workspace, save);
  function toggleTask(task: Task, target: string) {
    const reopen = task.status === "done";
    save(
      { kind: "task", task: { ...task, status: reopen ? "todo" : "done" } },
      reopen ? "Task reopened." : "Task completed.",
      target,
      reopen ? "information" : "success",
    );
    requestAnimationFrame(() => {
      if (!document.getElementById(target)) document.getElementById("relay-heading")?.focus();
    });
  }

  const work = { workspace, editProject, editTask, toggleTask };
  return (
    <div className="relay-shell" data-collapsed={session.collapsed}>
      <Sidebar
        session={session}
        route={route}
        toggleSidebar={actions.toggleSidebar}
        toggleReports={actions.toggleReports}
        undo={undo}
        signOut={() => {
          lastToast.current = null;
          actions.signOut();
          window.history.replaceState(null, "", relayHref);
        }}
      />
      <main id="main" className="relay-main">
        <div className="relay-meta">
          <span>
            {workspace.name}
            {route.view === "reports" && " / Reports"}
          </span>
          <span>
            <time dateTime={TODAY}>{sampleDate}</time> · Sample data
          </span>
        </div>
        {actions.temporary && (
          <Notice
            className="relay-warning"
            role="alert"
            tone="warning"
            message="Storage is unavailable. Changes will be lost on reload."
          />
        )}
        {route.view === "tasks" ? (
          <Tasks {...work} filters={route.filters} />
        ) : route.view === "projects" ? (
          <Projects
            {...work}
            projectId={route.projectId}
            filter={route.filter}
            view={session.projectView ?? "list"}
            onViewChange={actions.setProjectView}
          />
        ) : route.view === "reports" ? (
          <Reports {...work} report={route.report} />
        ) : (
          <Overview {...work} />
        )}
      </main>
      {dialogs}
    </div>
  );
}

export function Relay({ fallback }: { fallback: React.ReactNode }) {
  const actions = useRelaySession();
  const lastToast = useRef<ChangeToast | null>(null);
  const { ready, session, signIn } = actions;
  const query = useSearchParams();
  const [registration, setRegistration] = useState<Identity | null>(null);

  // Next commits a query change asynchronously. Wait before exposing the new workspace.
  useEffect(() => {
    if (registration && !query.size) {
      signIn(registration);
      setRegistration(null);
    }
  }, [registration, query, signIn]);
  const route = session && destination(query, session.workspace);
  const invalid = !!session && !route;
  const current = !session
    ? "entry"
    : route?.view === "projects"
      ? `projects/${route.projectId}`
      : route?.view === "reports"
        ? `reports/${route.report.id}`
        : (route?.view ?? "overview");
  const previous = useRef<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (invalid) window.history.replaceState(null, "", relayHref);
    if (previous.current && previous.current !== current) {
      window.scrollTo(0, 0);
      document.getElementById("relay-heading")?.focus({ preventScroll: true });
    }
    previous.current = current;
  }, [current, invalid, ready]);

  if (!ready) return fallback;
  if (!session)
    return (
      <Auth
        onEnter={(identity, registered) => {
          if (registered && query.size) {
            setRegistration(identity);
            window.history.replaceState(null, "", relayHref);
          } else {
            signIn(identity);
          }
        }}
      />
    );
  // Navigation resets drafts but must not restart a confirmation's timeout.
  return (
    <ToastProvider timeout={5000} limit={3}>
      <Workspace
        key={current}
        lastToast={lastToast}
        session={session}
        route={route ?? { view: "overview" }}
        actions={actions}
      />
    </ToastProvider>
  );
}
