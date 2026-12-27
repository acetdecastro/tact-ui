import type { Filters, Workspace } from "./model";

export const relayHref = "/examples/relay";

function href(view: string, params: Record<string, string>) {
  const query = new URLSearchParams({ view });
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value);
  }
  return `${relayHref}?${query}`;
}

export const projectsHref = (projectId = "", filter = "") =>
  href("projects", { project: projectId, filter });

export const tasksHref = (filters: Partial<Filters> = {}) => href("tasks", filters);

export const reports = [
  { id: "health", label: "Project health" },
  { id: "workload", label: "Team workload" },
  { id: "deadlines", label: "Deadlines" },
] as const;

export type Report = (typeof reports)[number];
export const reportHref = (report: Report["id"]) => href("reports", { report });

export type Destination =
  | { view: "overview" }
  | { view: "projects"; projectId: string; filter: string }
  | { view: "reports"; report: Report }
  | { view: "tasks"; filters: Filters };

// A saved link may refer to a record from a previous demo session.
export function destination(
  query: Pick<URLSearchParams, "get">,
  workspace: Workspace,
): Destination | null {
  const view = query.get("view");
  if (!view || view === "overview") return { view: "overview" };
  if (view === "reports") {
    const id = query.get("report") ?? reports[0].id;
    const report = reports.find((item) => item.id === id);
    return report ? { view, report } : null;
  }
  const project = query.get("project") || "";
  if (project && !workspace.projects.some((item) => item.id === project)) return null;
  if (view === "projects") {
    const filter = query.get("filter") || "";
    return ["", "active", "empty", "complete"].includes(filter)
      ? { view, projectId: project, filter }
      : null;
  }
  if (view !== "tasks") return null;
  const assignee = query.get("assignee") || "";
  const due = query.get("due") || "";
  const status = query.get("status") || "";
  if (
    (assignee && assignee !== "unassigned" && !workspace.members.some((m) => m.id === assignee)) ||
    !["", "today", "overdue", "upcoming", "none"].includes(due) ||
    !["", "open", "todo", "in-progress", "done"].includes(status)
  )
    return null;
  return { view, filters: { project, assignee, due, status } };
}
