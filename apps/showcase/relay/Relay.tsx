"use client";

import { useSave } from "../components/useSave";
import { usePreviewLoad, WorkspacePreview } from "../components/ExampleLoading";
import { useDemo } from "../components/demo";
import { DemoIndicator } from "../components/FailureSimulator";
import {
  Button,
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
import {
  applyChange,
  type Change,
  type Identity,
  type Session,
  type Task,
  type TaskPatch,
  TODAY,
} from "./model";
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

type WorkspaceProps = {
  session: Session;
  route: Destination;
  actions: ReturnType<typeof useRelaySession>;
  lastToast: RefObject<ChangeToast | null>;
};

// A navigation can discard a route's editor, but submitted changes belong to the session.
function Workspace({ current, ...props }: WorkspaceProps & { current: string }) {
  const attempt = useSave("relay");
  const [preview, setPreview] = useState<Change | null>(null);
  return (
    <WorkspaceView
      key={current}
      {...props}
      attempt={attempt}
      preview={preview}
      setPreview={setPreview}
    />
  );
}
function WorkspaceView({
  session,
  route,
  actions,
  lastToast,
  attempt,
  preview,
  setPreview,
}: WorkspaceProps & {
  attempt: ReturnType<typeof useSave>;
  preview: Change | null;
  setPreview: (change: Change | null) => void;
}) {
  const workspace = preview ? applyChange(session.workspace, preview) : session.workspace;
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
    attempt.cancel();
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

  const { dialogs, editProject: openProject, editTask: openTask } = useEditors(workspace, save);
  function editProject(...args: Parameters<typeof openProject>) {
    if (!attempt.pending) {
      attempt.cancel();
      openProject(...args);
    }
  }
  function editTask(...args: Parameters<typeof openTask>) {
    if (attempt.pending) return;
    attempt.cancel();
    if (!workspace.projects.length) editProject();
    else openTask(...args);
  }
  function perform(
    change: Change,
    message: string,
    target: string,
    tone: "success" | "information" = "success",
  ) {
    attempt.submit(
      () => save(change, message, target, tone),
      (active) => setPreview(active ? change : null),
    );
  }
  function toggleTask(task: Task, target: string) {
    const reopen = task.status === "done";
    perform(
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
    perform(
      { kind: "batch", ids, patch },
      `${ids.length} ${ids.length === 1 ? "task" : "tasks"} ${result}.`,
      target,
    );
    focusAfterChange(target);
  }
  const work = {
    workspace,
    editProject,
    editTask,
    toggleTask,
    updateTasks,
    saving: attempt.pending,
    pendingIds:
      preview?.kind === "task" ? [preview.task.id] : preview?.kind === "batch" ? preview.ids : [],
  };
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
        <DemoIndicator product="relay" />
        {attempt.feedback}
        {actions.temporary && (
          <Notice
            className="relay-warning"
            role="alert"
            tone="warning"
            message="Storage is unavailable. Changes will be lost on reload."
          />
        )}
        {!workspace.projects.length ? (
          <div className="relay-empty-projects">
            <h1 id="relay-heading" tabIndex={-1}>
              No projects yet
            </h1>
            <p>Create a project to start adding tasks.</p>
            <Button id="relay-add-project" onClick={() => editProject()}>
              New project
            </Button>
          </div>
        ) : route.view === "tasks" ? (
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

export function Relay(props: { fallback: React.ReactNode }) {
  const { sandbox } = useDemo("relay");
  return <RelayContent key={String(sandbox)} {...props} />;
}
function RelayContent({ fallback }: { fallback: React.ReactNode }) {
  const actions = useRelaySession();
  const lastToast = useRef<ChangeToast | null>(null);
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
    if (!ready || loading) return;
    if (invalid) window.history.replaceState(null, "", relayHref);
    if (previous.current && previous.current !== current) {
      window.scrollTo(0, 0);
      document.getElementById("relay-heading")?.focus({ preventScroll: true });
    }
    previous.current = current;
  }, [current, invalid, ready, loading]);

  if (!ready) return fallback;
  if (loading) return <WorkspacePreview collapsed={session?.collapsed} />;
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
        current={current}
        lastToast={lastToast}
        session={session}
        route={route ?? { view: "overview" }}
        actions={actions}
      />
    </ToastProvider>
  );
}
