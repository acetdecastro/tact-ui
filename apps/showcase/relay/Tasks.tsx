import { useSearchShortcut } from "../components/useSearchShortcut";
import {
  ActionBar,
  Menu,
  Button,
  Checkbox,
  EditIcon,
  FilterBar,
  FilterChip,
  EmptyState,
  PlusIcon,
  SearchIcon,
  Select,
  Status,
  TableSortHead,
  TextInput,
  DataTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  DataTableRow,
} from "@tact-ui/react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SavedViews } from "../components/SavedViews";
import { useColumnWidths, ColumnPicker, useSelection } from "../components/Selection";
import { assignees, taskStatuses } from "./Editors";
import { tasksHref } from "./links";
import { type Filters, filterTasks, formatDate, type Task, type TaskPatch, TODAY } from "./model";
import type { WorkProps } from "./ui";
import "./work.css";

const dates = [
  { value: "all", label: "All dates" },
  { value: "today", label: "Today" },
  { value: "overdue", label: "Past dates" },
  { value: "upcoming", label: "Upcoming" },
  { value: "none", label: "No date" },
];
const titleOrder = new Intl.Collator("en", { sensitivity: "base", numeric: true });

export function TaskDate({ task }: { task: Task }) {
  if (!task.due) return "No date";
  const overdue = task.status !== "done" && task.due < TODAY;
  return (
    <time dateTime={task.due} className={overdue ? "relay-overdue" : undefined}>
      {overdue && <span>Overdue </span>}
      <span>{formatDate(task.due)}</span>
    </time>
  );
}

export function TaskList({
  workspace,
  saving,
  pendingIds,
  tasks,
  editTask,
  toggleTask,
  updateTasks,
  inProject,
  resetFilters,
  byDeadline,
  filters,
}: Pick<WorkProps, "workspace" | "saving" | "pendingIds" | "editTask" | "toggleTask" | "updateTasks"> & {
  tasks: Task[];
  inProject?: boolean;
  resetFilters?: () => void;
  byDeadline?: boolean;
  filters?: Filters;
}) {
  const router = useRouter();
  const searchInput = useSearchShortcut();
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState(byDeadline ? "due-asc" : "default");
  const query = search.trim().toLowerCase();
  const projects = useMemo(
    () => new Map(workspace.projects.map((project) => [project.id, project.name])),
    [workspace.projects],
  );
  const members = useMemo(
    () => new Map(workspace.members.map((member) => [member.id, member.name])),
    [workspace.members],
  );
  const pending = new Set(pendingIds);
  const ascending = order.endsWith("-asc");
  const visible = useMemo(() => {
    const matches = query
      ? tasks.filter(
          (task) =>
            task.title.toLowerCase().includes(query) ||
            (!inProject && projects.get(task.projectId)?.toLowerCase().includes(query)),
        )
      : tasks;
    // The deadlines report supplies tasks in ascending order already.
    if (order === "default" || (byDeadline && order === "due-asc")) return matches;
    const sign = ascending ? 1 : -1;
    return [...matches].sort((a, b) => {
      if (order.startsWith("title")) return sign * titleOrder.compare(a.title, b.title);
      if (!a.due || !b.due) return Number(!a.due) - Number(!b.due);
      return sign * a.due.localeCompare(b.due);
    });
  }, [query, tasks, projects, inProject, order, ascending, byDeadline]);

  const selection = useSelection(
    visible.map((task) => task.id),
    "tasks",
  );
  const [hidden, setHidden] = useState<string[]>([]);
  const widths = useColumnWidths(inProject ? "project-tasks" : "tasks", columnDefaults, hidden);
  const selected = visible.filter((task) => selection.selected.has(task.id));
  function apply(patch: TaskPatch) {
    selection.clear();
    updateTasks(selected, patch);
  }
  const activeFilters = filters ? Object.entries(filters).filter(([, value]) => value) : [];
  const clear = () => {
    setSearch("");
    resetFilters?.();
    searchInput.current?.focus();
  };
  function filterName(key: string, value: string) {
    if (key === "status" && value === "open") return "Open";
    if (key === "project") return projects.get(value) ?? value;
    const options = key === "assignee" ? assignees(workspace) : key === "due" ? dates : taskStatuses;
    return options.find((o) => o.value === value)?.label ?? value;
  }
  function heading(field: "title" | "due", label: string) {
    const active = order.startsWith(field);
    return (
      <TableSortHead
        style={widths.style(label)}
        direction={active ? (ascending ? "ascending" : "descending") : undefined}
        onSort={() => setOrder(field + (active && ascending ? "-desc" : "-asc"))}
      >
        {label}
      </TableSortHead>
    );
  }

  return (
    <>
      <div className="relay-task-tools">
        <TextInput
          ref={searchInput}
          aria-keyshortcuts="Control+/ Meta+/"
          title="Search (Command / or Ctrl /)"
          aria-label="Search tasks"
          type="search"
          leading={<SearchIcon />}
          clearable
          clearLabel="Clear search"
          placeholder={inProject ? "Search tasks" : "Search tasks or projects"}
          value={search}
          onValueChange={setSearch}
        />
        <div className="relay-task-sort">
          <Select
            aria-label="Sort tasks"
            value={order}
            onValueChange={setOrder}
            options={[
              { value: "default", label: "Default order" },
              { value: "title-asc", label: "Task A–Z" },
              { value: "title-desc", label: "Task Z–A" },
              { value: "due-asc", label: "Earliest due first" },
              { value: "due-desc", label: "Latest due first" },
            ]}
          />
        </div>
      </div>
      {(!!search || !!activeFilters.length) && (
        <FilterBar clearLabel="Reset filters" onClear={clear}>
          {search && (
            <FilterChip
              label={search}
              onRemove={() => {
                setSearch("");
                searchInput.current?.focus();
              }}
            />
          )}
          {activeFilters.map(([key, value]) => (
            <FilterChip
              key={key}
              label={`${key === "due" ? "Due date" : key[0].toUpperCase() + key.slice(1)} · ${filterName(key, value)}`}
              onRemove={() => {
                router.push(tasksHref({ ...filters, [key]: "" }), { scroll: false });
                searchInput.current?.focus();
              }}
            />
          ))}
        </FilterBar>
      )}
      <div className="relay-task-count">
        <output>
          {visible.length} {visible.length === 1 ? "task" : "tasks"}
        </output>
        <div className="selection-tools">
          {filters && !selection.mode && (
            <SavedViews
              scope="tasks"
              current={{ filters: { ...filters }, search, order, hidden, customers: [] }}
              restore={(view) => {
                const { project, assignee, due, status } = view.filters;
                router.push(tasksHref({ project, assignee, due, status }), { scroll: false });
                setSearch(view.search);
                setHidden(view.hidden);
                setOrder(view.order);
              }}
            />
          )}
          {visible.length > 0 && (
            <>
              {!selection.mode && (
                <ColumnPicker
                  widths={widths.controls}
                  columns={["Assignee", "Status"]}
                  hidden={hidden}
                  onChange={setHidden}
                />
              )}
              {selection.controls}
            </>
          )}
        </div>
      </div>
      {visible.length ? (
        <DataTable {...widths.tableProps} stickyHeader className="relay-tasks" aria-label="Tasks">
          <TableHeader>
            <DataTableRow>
              {heading("title", "Task")}
              <TableHead style={widths.style("Assignee")} hidden={hidden.includes("Assignee")}>
                Assignee
              </TableHead>
              {heading("due", "Due date")}
              <TableHead align="end" style={widths.style("Status")} hidden={hidden.includes("Status")}>
                Status
              </TableHead>
            </DataTableRow>
          </TableHeader>
          <TableBody>
            {visible.map((task) => {
              const done = task.status === "done";
              const project = projects.get(task.projectId);
              const owner = task.assigneeId && members.get(task.assigneeId);
              const busy = pending.has(task.id);
              const toggleId = `relay-toggle-${task.id}`;
              return (
                <DataTableRow
                  key={task.id}
                  selected={selection.selected.has(task.id)}
                  data-status={task.status}
                  aria-busy={busy || undefined}
                >
                  <TableCell>
                    <div className="relay-task">
                      {selection.mode ? (
                        selection.checkbox(task.id, task.title)
                      ) : (
                        <Checkbox
                          id={toggleId}
                          disabled={saving}
                          aria-label={`${done ? "Reopen" : "Complete"} ${task.title}`}
                          checked={done}
                          onCheckedChange={() => toggleTask(task, toggleId)}
                        />
                      )}
                      <div className="relay-task-info">
                        <button
                          type="button"
                          id={`relay-edit-task-${task.id}`}
                          aria-label={`Edit ${task.title}`}
                          onClick={(event) => editTask(task, undefined, event.currentTarget.id)}
                        >
                          <span className="relay-task-label">{task.title}</span>
                          <EditIcon size={16} />
                        </button>
                        {!inProject && <span className="relay-task-project">{project}</span>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell hidden={hidden.includes("Assignee")}>{owner ?? "Unassigned"}</TableCell>
                  <TableCell>
                    <TaskDate task={task} />
                  </TableCell>
                  <TableCell align="end" hidden={hidden.includes("Status")}>
                    <Status
                      tone={done ? "success" : task.status === "in-progress" ? "information" : "neutral"}
                    >
                      {busy ? "Saving…" : taskStatuses.find((item) => item.value === task.status)?.label}
                    </Status>
                  </TableCell>
                </DataTableRow>
              );
            })}
          </TableBody>
        </DataTable>
      ) : (
        <EmptyState
          state={query || activeFilters.length ? "filtered" : "first-use"}
          title={query || activeFilters.length ? "No matching tasks" : "No tasks yet"}
          description={
            query
              ? "Try another search or clear the search field."
              : activeFilters.length
                ? "Change or reset your filters to see more tasks."
                : "Create a task to start tracking work."
          }
        >
          {query || activeFilters.length ? (
            <Button variant="ghost" onClick={clear}>
              Show all tasks
            </Button>
          ) : null}
        </EmptyState>
      )}
      <ActionBar count={selected.length} onClear={selection.clear}>
        <Menu
          side="top"
          trigger={
            <Button size="sm" variant="ghost">
              Assign
            </Button>
          }
          items={assignees(workspace).map(({ value, label }) => {
            const assigneeId = value === "unassigned" ? null : value;
            return {
              label,
              disabled: selected.every((t) => t.assigneeId === assigneeId),
              onClick: () => apply({ assigneeId }),
            };
          })}
        />
        <Menu
          side="top"
          trigger={
            <Button size="sm" variant="ghost">
              Status
            </Button>
          }
          items={taskStatuses.map(({ value, label }) => ({
            label,
            disabled: selected.every((t) => t.status === value),
            onClick: () => apply({ status: value }),
          }))}
        />
      </ActionBar>
    </>
  );
}

const columnDefaults = { Task: 43, Assignee: 20, "Due date": 21, Status: 16 };
export function Tasks({ filters, ...work }: WorkProps & { filters: Filters }) {
  const { workspace, editTask } = work;
  const router = useRouter();
  const tasks = filterTasks(workspace, filters);
  const filtered = Object.values(filters).some(Boolean);

  function filter(key: keyof Filters) {
    return {
      value: filters[key] || "all",
      onValueChange: (value: string) =>
        router.push(tasksHref({ ...filters, [key]: value === "all" ? "" : value }), { scroll: false }),
    };
  }

  return (
    <>
      <div className="relay-heading">
        <h1 id="relay-heading" tabIndex={-1}>
          Tasks
        </h1>
        <Button
          data-kubai-trigger
          id="relay-add-task"
          onClick={(event) => editTask(undefined, filters.project, event.currentTarget.id)}
        >
          <PlusIcon motion /> New task
        </Button>
      </div>
      <div className="relay-work">
        <div className="relay-filters">
          <Select
            aria-label="Project"
            {...filter("project")}
            options={[
              { value: "all", label: "All projects" },
              ...workspace.projects.map(({ id, name }) => ({ value: id, label: name })),
            ]}
          />
          <Select
            aria-label="Assignee"
            {...filter("assignee")}
            options={[{ value: "all", label: "All assignees" }, ...assignees(workspace)]}
          />
          <Select aria-label="Due date" {...filter("due")} options={dates} />
          <Select
            aria-label="Status"
            {...filter("status")}
            options={[
              { value: "all", label: "All statuses" },
              { value: "open", label: "Open" },
              ...taskStatuses,
            ]}
          />
        </div>
        <TaskList
          {...work}
          tasks={tasks}
          filters={filters}
          resetFilters={
            filtered
              ? () => {
                  router.push(tasksHref(), { scroll: false });
                  document.getElementById("relay-heading")?.focus();
                }
              : undefined
          }
        />
      </div>
    </>
  );
}
