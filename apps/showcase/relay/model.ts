// A fixed calendar day keeps the sample deadlines meaningful in every time zone.
export const TODAY = "2027-05-16";
const tomorrow = "2027-05-17";

export type Identity = { name: string; workspace: string };
export type Member = { id: string; name: string };

export type Project = { id: string; name: string; description: string };
export type Task = {
  id: string;
  title: string;
  projectId: string;
  assigneeId: string | null;
  due: string | null;
  status: "todo" | "in-progress" | "done";
};
export type Workspace = {
  name: string;
  members: Member[];
  projects: Project[];
  tasks: Task[];
};
export type TaskPatch = Pick<Task, "assigneeId"> | Pick<Task, "status">;
export type Change =
  | { kind: "batch"; ids: string[]; patch: TaskPatch }
  | { kind: "project"; project: Project }
  | { kind: "task"; task: Task };
export type ProjectView = "list" | "cards";
export type Session = {
  workspace: Workspace;
  collapsed: boolean;
  reportsOpen?: boolean;
  projectView?: ProjectView;
  undo: { before: Workspace; message: string; target: string } | null;
};

function sample(
  id: string,
  title: string,
  projectId: string,
  assigneeId: string | null,
  due: string | null,
  status: Task["status"],
): Task {
  return { id, title, projectId, assigneeId, due, status };
}

export function createWorkspace(identity: Identity): Workspace {
  return {
    name: identity.workspace,
    members: [
      { id: "me", name: identity.name },
      { id: "mia", name: "Mia Santos" },
      { id: "jon", name: "Jon Lim" },
      { id: "theo", name: "Theo Tan" },
    ],
    projects: [
      {
        id: "launch",
        name: "Website launch",
        description: "Publish the new studio site and portfolio.",
      },
      { id: "brand", name: "Brand refresh", description: "Update the visual identity and stationery." },
      { id: "campaign", name: "Spring campaign", description: "Prepare the pitch and social assets." },
      {
        id: "research",
        name: "Research notes",
        description: "Turn client interviews into a short report.",
      },
    ],
    tasks: [
      sample("copy", "Approve final copy", "launch", "me", TODAY, "in-progress"),
      sample("proof", "Check print proof", "brand", "mia", TODAY, "todo"),
      sample("deck", "Review pitch deck", "campaign", "jon", TODAY, "in-progress"),
      sample("quotes", "Select interview quotes", "research", "theo", "2027-05-15", "todo"),
      sample("files", "Send files to the printer", "brand", "me", tomorrow, "todo"),
      sample("captions", "Draft social captions", "campaign", "mia", tomorrow, "in-progress"),
      sample("themes", "Group feedback by theme", "research", "me", "2027-05-19", "todo"),
      sample("schedule", "Schedule launch posts", "campaign", null, "2027-05-22", "todo"),
      sample("report", "Share the research summary", "research", null, null, "todo"),
      sample("sitemap", "Plan site navigation", "launch", "me", "2027-05-02", "done"),
      sample("photos", "Choose project photos", "launch", "mia", "2027-05-04", "done"),
      sample("portfolio", "Build portfolio pages", "launch", "jon", "2027-05-06", "done"),
      sample("mobile", "Test mobile layouts", "launch", "theo", "2027-05-09", "done"),
      sample("links", "Verify contact links", "launch", "me", "2027-05-14", "done"),
      sample("palette", "Pick a color palette", "brand", "mia", "2027-05-05", "done"),
      sample("type", "Set type styles", "brand", "jon", "2027-05-08", "done"),
      sample("cards", "Design business cards", "brand", "mia", "2027-05-12", "done"),
      sample("brief", "Confirm the campaign brief", "campaign", "me", "2027-05-07", "done"),
      sample("concept", "Choose a creative direction", "campaign", "jon", "2027-05-11", "done"),
      sample("interviews", "Transcribe interviews", "research", "theo", "2027-05-10", "done"),
    ],
  };
}

export function isDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !value.startsWith("0000") &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

const dateOptions = { timeZone: "UTC", day: "numeric", month: "short" } as const;
const shortDate = new Intl.DateTimeFormat("en-GB", dateOptions);
const fullDate = new Intl.DateTimeFormat("en-GB", { ...dateOptions, year: "numeric" });

export function formatDate(due: string | null) {
  if (!due) return "No date";
  if (due === TODAY) return "Today";
  if (due === tomorrow) return "Tomorrow";
  const format = due.slice(0, 4) === TODAY.slice(0, 4) ? shortDate : fullDate;
  const date = new Date(due);
  return Number.isNaN(date.getTime()) ? date.toString() : format.format(date);
}

export type Filters = { project: string; assignee: string; due: string; status: string };
export const emptyFilters: Filters = { project: "", assignee: "", due: "", status: "" };

function matchesDate(due: string | null, filter: string) {
  switch (filter) {
    case "today":
      return due === TODAY;
    case "overdue":
      return due !== null && due < TODAY;
    case "upcoming":
      return due !== null && due > TODAY;
    case "none":
      return due === null;
    default:
      return false;
  }
}

export function filterTasks(
  workspace: Pick<Workspace, "tasks">,
  filters: Partial<Filters> = emptyFilters,
) {
  const { project, assignee, due, status } = filters;
  return workspace.tasks.filter(
    (task) =>
      (!project || task.projectId === project) &&
      (!assignee || (task.assigneeId ?? "unassigned") === assignee) &&
      (!due || matchesDate(task.due, due)) &&
      (!status || (status === "open" ? task.status !== "done" : task.status === status)),
  );
}

// ISO dates sort chronologically. Keep tasks without dates at the end.
function byDeadline(a: Task, b: Task) {
  if (a.due === b.due) return 0;
  if (!a.due) return 1;
  if (!b.due) return -1;
  return a.due < b.due ? -1 : 1;
}

export function openByDeadline(workspace: Pick<Workspace, "tasks">) {
  return filterTasks(workspace, { status: "open" }).sort(byDeadline);
}

function counts(done: number, total: number) {
  const status: "empty" | "active" | "complete" =
    total === 0 ? "empty" : total === done ? "complete" : "active";
  return { done, total, status };
}

export function progress(workspace: Workspace, projectId: string) {
  const tasks = workspace.tasks.filter((task) => task.projectId === projectId);
  return counts(tasks.filter((task) => task.status === "done").length, tasks.length);
}

export type ProjectSummary = {
  project: Project;
  counts: ReturnType<typeof counts>;
  next?: Task;
  contributors: Member[];
};

// Build the project list, dashboard and health report from the same workspace snapshot.
export function summarizeProjects(workspace: Workspace) {
  const projects = new Map<string, ProjectSummary>();
  for (const project of workspace.projects) {
    projects.set(project.id, { project, counts: counts(0, 0), contributors: [] });
  }
  const assignments = new Map(workspace.members.map(({ id }) => [id, new Set<ProjectSummary>()]));
  const due: Task[] = [];
  let done = 0;
  for (const task of workspace.tasks) {
    const row = projects.get(task.projectId);
    if (!row) continue;
    row.counts.total++;
    if (task.status === "done") {
      row.counts.done++;
      done++;
    } else {
      if (task.due === TODAY) due.push(task);
      if (!row.next || byDeadline(task, row.next) < 0) row.next = task;
    }
    const { assigneeId } = task;
    if (assigneeId !== null) assignments.get(assigneeId)?.add(row);
  }
  // Preserve the roster order even when tasks are reordered or reassigned.
  for (const member of workspace.members) {
    for (const row of assignments.get(member.id) ?? []) row.contributors.push(member);
  }
  let active = 0;
  for (const row of projects.values()) {
    row.counts = counts(row.counts.done, row.counts.total);
    if (row.counts.status === "active") active++;
  }
  return { projects, due, totals: { due: due.length, active, done } };
}

export function stats(workspace: Workspace) {
  return summarizeProjects(workspace).totals;
}

export function teamWorkload(workspace: Workspace) {
  const people = new Map<string, Member & { open: number; next?: Task }>();
  for (const { id, name } of workspace.members) people.set(id, { id, name, open: 0 });
  people.set("unassigned", { id: "unassigned", name: "Unassigned", open: 0 });
  let maximum = 1;
  for (const task of workspace.tasks) {
    if (task.status === "done") continue;
    const row = people.get(task.assigneeId ?? "unassigned");
    if (!row) continue;
    row.open++;
    maximum = Math.max(maximum, row.open);
    if (!row.next || byDeadline(task, row.next) < 0) row.next = task;
  }
  return { people: Array.from(people.values()), maximum };
}

function upsert<T extends { id: string }>(rows: T[], row: T) {
  if (!rows.some((item) => item.id === row.id)) return [row, ...rows];
  return rows.map((item) => (item.id === row.id ? row : item));
}

export function applyChange(workspace: Workspace, change: Change): Workspace {
  if (change.kind === "batch") {
    const ids = new Set(change.ids);
    return {
      ...workspace,
      tasks: workspace.tasks.map((task) => (ids.has(task.id) ? { ...task, ...change.patch } : task)),
    };
  }
  return change.kind === "task"
    ? { ...workspace, tasks: upsert(workspace.tasks, change.task) }
    : { ...workspace, projects: upsert(workspace.projects, change.project) };
}
