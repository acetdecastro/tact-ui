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
  SearchIcon,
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
import { RecordTools } from "../components/RecordTools";
import { useColumnWidths, useSelection } from "../components/Selection";
import { assignees, taskStatuses } from "./Editors";
import { TaskPrompt } from "./TaskPrompt";
import { dates, TaskFilterFields, TaskFilterSheet, TaskOrder } from "./TaskFilters";
import { tasksHref } from "./links";
import { type Filters, filterTasks, formatDate, type Task, type TaskPatch, TODAY } from "./model";
import type { WorkProps } from "./ui";
import "./work.css";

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
      {filters && (
        <div className="relay-filters">
          <TaskFilterFields
            workspace={workspace}
            filters={filters}
            onChange={(next) => router.push(tasksHref(next), { scroll: false })}
          />
        </div>
      )}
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
        {filters && (
          <TaskFilterSheet
            searchInput={searchInput}
            workspace={workspace}
            filters={filters}
            order={order}
            onSort={setOrder}
            onChange={(next) => router.push(tasksHref(next), { scroll: false })}
          />
        )}
        <div className="relay-task-sort">
          <TaskOrder order={order} onSort={setOrder} />
        </div>
        <RecordTools
          noun="tasks"
          hasRows={visible.length > 0}
          selection={selection}
          columns={{
            widths: widths.controls,
            columns: ["Assignee", "Status"],
            hidden,
            onChange: setHidden,
          }}
          views={
            filters
              ? {
                  scope: "tasks",
                  current: { filters: { ...filters }, search, order, hidden, customers: [] },
                  restore(view) {
                    const { project, assignee, due, status } = view.filters;
                    router.push(tasksHref({ project, assignee, due, status }), { scroll: false });
                    setSearch(view.search);
                    setHidden(view.hidden);
                    setOrder(view.order);
                  },
                }
              : undefined
          }
        />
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
              const busy = pendingIds.has(task.id);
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
                      tone={
                        busy
                          ? "neutral"
                          : done
                            ? "success"
                            : task.status === "in-progress"
                              ? "information"
                              : "neutral"
                      }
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
          state="filtered"
          title="No matching tasks"
          description={
            query
              ? "Try another search or clear the search field."
              : "Change or reset your filters to see more tasks."
          }
        >
          <Button variant="ghost" onClick={clear}>
            Show all tasks
          </Button>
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

  const firstUse = !workspace.tasks.length && !filtered;

  return (
    <>
      <div className="relay-heading">
        <h1 id="relay-heading" tabIndex={-1}>
          Tasks
        </h1>
        {!firstUse && <TaskPrompt editTask={editTask} projectId={filters.project} />}
      </div>
      <div className="relay-work">
        {firstUse ? (
          <TaskPrompt firstUse editTask={editTask} />
        ) : (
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
        )}
      </div>
    </>
  );
}
