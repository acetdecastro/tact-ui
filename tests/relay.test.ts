// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, test, vi } from "vitest";
import {
  applyChange,
  createWorkspace,
  filterTasks,
  formatDate,
  isDate,
  openByDeadline,
  progress,
  stats,
  summarizeProjects,
  teamWorkload,
  TODAY,
} from "../apps/showcase/relay/model";
import { useRelaySession } from "../apps/showcase/relay/session";

const identity = { name: "Alex Reyes", workspace: "Forma Studio" };
const sample = createWorkspace(identity);
const [copy] = sample.tasks;
const key = "tact.relay.v1";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  sessionStorage.clear();
});

test("the final launch task changes all three dashboard totals and can reopen", () => {
  expect(stats(sample)).toEqual({ due: 3, active: 4, done: 11 });
  expect(progress(sample, "launch")).toEqual({ done: 5, total: 6, status: "active" });
  const today = { due: "today", status: "open" };
  expect(filterTasks(sample, today).map((task) => task.title)).toEqual([
    "Approve final copy",
    "Check print proof",
    "Review pitch deck",
  ]);
  const finished = applyChange(sample, { kind: "task", task: { ...copy, status: "done" } });
  expect(stats(finished)).toEqual({ due: 2, active: 3, done: 12 });
  expect(progress(finished, "launch")).toEqual({ done: 6, total: 6, status: "complete" });
  expect(filterTasks(finished, today)).toHaveLength(2);
  expect(filterTasks(finished, { due: "today", status: "done" })[0].id).toBe(copy.id);
  expect(applyChange(finished, { kind: "task", task: copy })).toEqual(sample);
});

test("moving and reassigning work updates both projects and the combined filters", () => {
  const moved = applyChange(sample, {
    kind: "task",
    task: { ...copy, projectId: "brand", assigneeId: "jon" },
  });
  expect(progress(moved, "launch")).toEqual({ done: 5, total: 5, status: "complete" });
  expect(progress(moved, "brand")).toEqual({ done: 3, total: 6, status: "active" });
  const filters = { project: "brand", assignee: "jon", due: "today", status: "in-progress" };
  expect(filterTasks(moved, filters).map((task) => task.id)).toEqual([copy.id]);
  expect(filterTasks(sample, filters)).toEqual([]);
  expect(filterTasks(sample, { assignee: "unassigned", due: "none" })[0].id).toBe("report");
  expect(filterTasks(sample, { assignee: "unassigned", due: "upcoming" })[0].id).toBe("schedule");
  expect(filterTasks(sample, { status: "open", due: "overdue" })[0].id).toBe("quotes");
});

test("empty projects stay out of the active count until a task is added", () => {
  const project = { id: "new", name: "New project", description: "" };
  const empty = applyChange(sample, { kind: "project", project });
  expect(progress(empty, project.id)).toEqual({ done: 0, total: 0, status: "empty" });
  expect(stats(empty)).toEqual(stats(sample));
  const task = { ...copy, id: "draft", title: "Draft a proposal", projectId: project.id };
  const active = applyChange(empty, { kind: "task", task });
  expect(stats(active).active).toBe(5);
  const done = applyChange(active, { kind: "task", task: { ...task, status: "done" } });
  expect(progress(done, project.id).status).toBe("complete");
  const next = applyChange(done, { kind: "task", task: { ...task, id: "review" } });
  expect(progress(next, project.id)).toEqual({ done: 1, total: 2, status: "active" });
});

test("project summaries retain roster and queue order across reassignment and completion", () => {
  const moved = applyChange(sample, {
    kind: "task",
    task: { ...copy, projectId: "brand", assigneeId: "jon" },
  });
  const { projects, due, totals } = summarizeProjects(moved);
  expect(Array.from(projects.keys())).toEqual(moved.projects.map(({ id }) => id));
  expect(due).toEqual(filterTasks(moved, { status: "open", due: "today" }));
  expect(totals).toEqual({ due: 3, active: 3, done: 11 });
  for (const [id, row] of projects) {
    expect(row.counts).toEqual(progress(moved, id));
    expect(row.next).toBe(openByDeadline(moved).find((task) => task.projectId === id));
  }
  expect(projects.get("brand")?.contributors.map(({ id }) => id)).toEqual(["me", "mia", "jon"]);
  expect(projects.get("brand")?.next?.id).toBe("copy");
  expect(projects.get("launch")?.next).toBeUndefined();
});

test("workload keeps idle members, undated work and stable deadline ties", () => {
  const tasks = [
    { ...copy, id: "undated", due: null },
    copy,
    { ...copy, id: "same-day" },
    { ...copy, id: "unassigned", due: null, assigneeId: null },
    { ...copy, id: "finished", status: "done" as const, due: "2027-05-01" },
  ];
  const { people, maximum } = teamWorkload({ ...sample, tasks });
  expect(maximum).toBe(3);
  expect(people.map(({ id, open, next }) => [id, open, next?.id])).toEqual([
    ["me", 3, "copy"],
    ["mia", 0, undefined],
    ["jon", 0, undefined],
    ["theo", 0, undefined],
    ["unassigned", 1, "unassigned"],
  ]);
  expect(teamWorkload({ ...sample, tasks: [] }).maximum).toBe(1);
});

test("project and workload aggregation read each task relationship once as groups grow", () => {
  const projects = Array.from({ length: 100 }, (_, i) => ({ ...sample.projects[0], id: String(i) }));
  const members = projects.map(({ id }) => ({ id, name: id }));
  let projectReads = 0;
  let memberReads = 0;
  const tasks = projects.map(({ id }) => ({
    ...copy,
    id,
    get projectId() {
      projectReads++;
      return id;
    },
    get assigneeId() {
      memberReads++;
      return id;
    },
  }));
  const workspace = { ...sample, projects, members, tasks };
  expect(summarizeProjects(workspace).totals.active).toBe(projects.length);
  expect(projectReads).toBe(tasks.length);
  expect(memberReads).toBe(tasks.length);
  memberReads = 0;
  expect(teamWorkload(workspace).maximum).toBe(1);
  expect(memberReads).toBe(tasks.length);
});

test("calendar labels use the sample day and reject impossible dates", () => {
  expect(formatDate(TODAY)).toBe("Today");
  expect(formatDate("2027-05-17")).toBe("Tomorrow");
  expect(formatDate("2027-05-01")).toBe("1 May");
  expect(formatDate("2028-02-29")).toBe("29 Feb 2028");
  expect(isDate("2028-02-29")).toBe(true);
  for (const date of [null, "2027-02-29", "2027-04-31", "2027-13-01", "2027-05-01T12:00Z"]) {
    expect(isDate(date)).toBe(false);
  }
});

test("Deadlines puts overdue tasks first, ignores closed work and leaves undated tasks last", () => {
  const open = openByDeadline(sample);
  expect(open.map((task) => task.id)).toEqual([
    "quotes",
    "copy",
    "proof",
    "deck",
    "files",
    "captions",
    "themes",
    "schedule",
    "report",
  ]);
  expect(sample.tasks[0]).toBe(copy);
  const rescheduled = applyChange(sample, { kind: "task", task: { ...copy, due: "2027-05-14" } });
  expect(openByDeadline(rescheduled)[0].id).toBe("copy");
});

test("the server shows a loading state until the browser can read the tab", () => {
  sessionStorage.setItem(key, JSON.stringify({ workspace: sample, collapsed: false, undo: null }));
  function Gate() {
    const { ready, session } = useRelaySession();
    return ready ? (session?.workspace.name ?? "Sign in") : "Loading";
  }
  expect(renderToString(createElement(Gate))).toBe("Loading");
  expect(renderHook(Gate).result.current).toBe(sample.name);
});

test("the latest Undo survives remounts and preserves workspace preferences", () => {
  const first = renderHook(useRelaySession);
  const relay = first.result;
  act(() => relay.current.signIn(identity));
  const project = { ...sample.projects[0], name: "New website" };
  act(() => relay.current.change({ kind: "project", project }, "Renamed", "rename"));
  const before = relay.current.session?.workspace;
  act(() => relay.current.change({ kind: "task", task: { ...copy, status: "done" } }, "Done", "copy"));
  act(() => relay.current.toggleSidebar());
  first.unmount();
  const { result } = renderHook(useRelaySession);
  expect(result.current.session?.undo).toEqual({ before, message: "Done", target: "copy" });
  act(() => {
    result.current.undo();
  });
  expect(result.current.session).toEqual({ workspace: before, collapsed: true, undo: null });
  // A toast captures the Undo handler from before the edit and can outlive that view.
  const undo = result.current.undo;
  act(() => result.current.change({ kind: "task", task: { ...copy, due: null } }, "Edited", "copy"));
  act(() => result.current.toggleSidebar());
  act(() => result.current.setProjectView("cards"));
  act(() => {
    undo();
  });
  expect(result.current.session).toEqual({
    workspace: before,
    collapsed: false,
    projectView: "cards",
    undo: null,
  });
  sessionStorage.setItem("other", "kept");
  act(() => result.current.signOut());
  expect(result.current.session).toBeNull();
  expect(sessionStorage.getItem(key)).toBeNull();
  expect(sessionStorage.getItem("other")).toBe("kept");
  act(() => result.current.signIn(identity));
  expect(result.current.session).toEqual({ workspace: sample, collapsed: false, undo: null });
});

test("unreadable sessions, broken references and invalid snapshots return to entry", () => {
  const invalid = { ...sample, tasks: [{ ...copy, projectId: "missing" }] };
  const valid = { workspace: sample, collapsed: false, undo: null };
  for (const raw of [
    "{",
    JSON.stringify({ ...valid, projectView: "invalid" }),
    JSON.stringify({ ...valid, workspace: invalid }),
    JSON.stringify({ ...valid, workspace: { ...sample, tasks: [{ ...copy, assigneeId: "missing" }] } }),
    JSON.stringify({
      ...valid,
      workspace: { ...sample, members: [...sample.members, sample.members[0]] },
    }),
    JSON.stringify({ ...valid, workspace: { ...sample, projects: [null] } }),
    JSON.stringify({ ...valid, workspace: { ...sample, members: [] } }),
    JSON.stringify({ ...valid, workspace: { ...sample, tasks: [copy, copy] } }),
    JSON.stringify({ ...valid, undo: { before: invalid, message: "", target: "" } }),
  ]) {
    sessionStorage.setItem(key, raw);
    const { result, unmount } = renderHook(useRelaySession);
    expect(result.current.ready).toBe(true);
    expect(result.current.session).toBeNull();
    unmount();
  }
});

test("blocked writes keep an editable session in memory", () => {
  const { result } = renderHook(useRelaySession);
  const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Storage blocked");
  });
  act(() => result.current.signIn({ name: "Sam", workspace: "North" }));
  expect(result.current.temporary).toBe(true);
  expect(result.current.session?.workspace.members[0].name).toBe("Sam");
  act(() => result.current.change({ kind: "task", task: { ...copy, due: null } }, "Edited", "copy"));
  expect(result.current.session?.workspace.tasks[0].due).toBeNull();
  expect(sessionStorage.getItem(key)).toBeNull();
  blocked.mockRestore();
  act(() => result.current.signOut());
  expect(result.current.session).toBeNull();
  expect(result.current.temporary).toBe(false);
});

test("a write-only storage API keeps changes available in memory", () => {
  const { result } = renderHook(useRelaySession);
  const denied = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("Storage read blocked");
  });
  act(() => result.current.signIn(identity));
  expect(result.current.temporary).toBe(true);
  expect(result.current.session?.workspace.name).toBe(identity.workspace);
  denied.mockRestore();
  act(() => result.current.signOut());
  expect(sessionStorage.getItem(key)).toBeNull();
});
