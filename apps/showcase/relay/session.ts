import { useDemo, sandboxStore, resetDemo } from "../components/demo";
import { relayViews } from "../components/SavedViews";
import { useSyncExternalStore } from "react";
import { createDemoStore, useDemoState } from "../components/demo-storage";
import {
  applyChange,
  type Change,
  createWorkspace,
  type Identity,
  isDate,
  type ProjectView,
  type Session,
  type Workspace,
} from "./model";

const key = "tact.relay.v1";

function validText(value: unknown, limit: number) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= limit;
}

function validIds(rows: { id: string }[]) {
  if (!Array.isArray(rows)) return null;
  const ids = new Set<string>();
  for (const row of rows) {
    if (typeof row?.id !== "string" || !/^[a-zA-Z0-9_-]+$/.test(row.id) || ids.has(row.id)) return null;
    ids.add(row.id);
  }
  return ids;
}

function validWorkspace(workspace: Workspace) {
  if (!workspace || !validText(workspace.name, 60)) return false;
  const { members, projects, tasks } = workspace;
  const memberIds = validIds(members);
  const projectIds = validIds(projects);
  if (!memberIds?.size || !projectIds || !validIds(tasks)) return false;
  return (
    members.every((member) => member.id !== "unassigned" && validText(member.name, 60)) &&
    projects.every(
      (project) =>
        validText(project.name, 72) &&
        typeof project.description === "string" &&
        project.description.length <= 240,
    ) &&
    new Set(projects.map((project) => project.name.toLowerCase())).size === projects.length &&
    tasks.every(
      (task) =>
        validText(task.title, 120) &&
        projectIds.has(task.projectId) &&
        (task.assigneeId === null || memberIds.has(task.assigneeId)) &&
        (task.due === null || isDate(task.due)) &&
        (task.status === "todo" || task.status === "in-progress" || task.status === "done"),
    )
  );
}

function readSession(raw: unknown): Session | null {
  const data = raw as Session | null;
  if (!data || typeof data.collapsed !== "boolean" || !validWorkspace(data.workspace)) return null;
  if (data.reportsOpen !== undefined && typeof data.reportsOpen !== "boolean") return null;
  if (data.projectView !== undefined && data.projectView !== "list" && data.projectView !== "cards")
    return null;
  const undo = data.undo;
  if (
    undo !== null &&
    (!undo ||
      typeof undo.message !== "string" ||
      typeof undo.target !== "string" ||
      !validWorkspace(undo.before))
  )
    return null;
  return data;
}

const store = createDemoStore<Session | null>("sessionStorage", key, null, readSession);

const sandboxStoreRelay = sandboxStore<Session | null>("relay", "relay.session", null, readSession);
// Distinguish the server snapshot from a signed-out tab without flashing the entry form.
const subscribeToHydration = () => () => {};

export function useRelaySession() {
  const ready = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const sandbox = useDemo("relay").sandbox;
  const [original, saveOriginal, temporary] = useDemoState(store);
  const [draft, saveDraft] = useDemoState(sandboxStoreRelay);
  const write = sandbox ? saveDraft : saveOriginal;
  const session = sandbox
    ? (draft ??
      (original
        ? { ...original, undo: null, workspace: { ...original.workspace, projects: [], tasks: [] } }
        : null))
    : original;
  return {
    ready,
    session,
    temporary,
    signIn(identity: Identity) {
      const workspace = createWorkspace(identity);
      saveOriginal({ workspace, collapsed: false, undo: null });
      if (sandbox)
        saveDraft({
          workspace: { ...workspace, projects: [], tasks: [] },
          collapsed: false,
          undo: null,
        });
    },
    signOut() {
      relayViews.write([]);
      // Clear the store's memory fallback and notify subscribers even if storage is blocked.
      resetDemo("relay");
      saveOriginal(null);
      try {
        window.sessionStorage.removeItem(key);
      } catch {
        // The current tab has already forgotten the session.
      }
    },
    toggleSidebar() {
      if (session) write({ ...session, collapsed: !session.collapsed });
    },
    toggleReports() {
      if (session) write({ ...session, reportsOpen: session.reportsOpen === false });
    },
    setProjectView(projectView: ProjectView) {
      if (session) write({ ...session, projectView });
    },
    change(change: Change, message: string, target: string) {
      if (!session) return;
      write({
        ...((sandbox ? sandboxStoreRelay : store).snapshot() ?? session),
        workspace: applyChange(session.workspace, change),
        undo: { before: session.workspace, message, target },
      });
    },
    undo() {
      // The toast can outlive the view that created it and any sidebar changes since.
      const latest = (sandbox ? sandboxStoreRelay : store).snapshot();
      if (!latest?.undo) return;
      write({ ...latest, workspace: latest.undo.before, undo: null });
      return latest.undo.target;
    },
  };
}
