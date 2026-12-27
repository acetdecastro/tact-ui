"use client";

import {
  CommandPalette,
  IconButton,
  SearchIcon,
  Notice,
  ToastProvider,
  UndoIcon,
  useToast,
} from "@tact-ui/react";
import { useRouter, useSearchParams } from "next/navigation";
import { type RefObject, useEffect, useRef, useState } from "react";
import { Auth } from "./Auth";
import { useEditors } from "./Editors";
import {
  type Destination,
  destination,
  relayHref,
  projectsHref,
  tasksHref,
  reportHref,
  reports,
} from "./links";
import { type Change, type Identity, type Session, type Task, type TaskPatch, TODAY } from "./model";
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
  const router = useRouter();
  const destinations = [
    ["Overview", relayHref],
    ["Projects", projectsHref()],
    ["Tasks", tasksHref()],
    ...reports.map((report) => [report.label, reportHref(report.id)]),
    ...workspace.projects.map((project) => [project.name, projectsHref(project.id)]),
  ];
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
    const record =
      change.kind === "project" ? change.project : change.kind === "task" ? change.task : undefined;
    const item = record ? `${change.kind}-${record.id}` : "batch";
    const previous = lastToast.current;
    // Only the latest change can be undone. Keep earlier confirmations on their original timers.
    if (previous && previous.item !== item) {
      toast.update(previous.id, { actionProps: undefined });
    }
    const id = toast.add({
      id: previous?.item === item ? previous.id : undefined,
      tone,
      title: message,
      description: record ? ("name" in record ? record.name : record.title) : undefined,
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

  function updateTasks(tasks: Task[], patch: TaskPatch) {
    const ids = tasks
      .filter((t) => ("status" in patch ? t.status !== patch.status : t.assigneeId !== patch.assigneeId))
      .map((t) => t.id);
    if (!ids.length) return;
    const result =
      "status" in patch
        ? patch.status === "done"
          ? "completed"
          : "updated"
        : patch.assigneeId
          ? "assigned"
          : "unassigned";
    const target = `relay-toggle-${ids[0]}`;
    save(
      { kind: "batch", ids, patch },
      `${ids.length} ${ids.length === 1 ? "task" : "tasks"} ${result}.`,
      target,
    );
    focusAfterChange(target);
  }
  const work = { workspace, editProject, editTask, toggleTask, updateTasks };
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
          <span className="relay-commands">
            <span>
              <time dateTime={TODAY}>{sampleDate}</time> · Sample data
            </span>
            <CommandPalette
              shortcut
              title="Go to"
              trigger={
                <IconButton
                  size="sm"
                  aria-label="Search workspace"
                  aria-keyshortcuts="Meta+k Control+k"
                  title="Search workspace (Command K or Ctrl K)"
                >
                  <SearchIcon size={16} />
                </IconButton>
              }
              commands={destinations.map(([label, href]) => ({
                id: href,
                label,
                onSelect: () => router.push(href),
              }))}
            />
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
