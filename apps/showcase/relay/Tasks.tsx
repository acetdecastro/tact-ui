import {
  Button,
  Checkbox,
  EditIcon,
  EmptyState,
  PlusIcon,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@tact-ui/react";
import { useRouter } from "next/navigation";
import { assignees, taskStatuses } from "./Editors";
import { tasksHref } from "./links";
import { type Filters, filterTasks, formatDate, type Task, TODAY } from "./model";
import type { WorkProps } from "./ui";
import "./work.css";

const dates = [
  { value: "all", label: "All dates" },
  { value: "today", label: "Today" },
  { value: "overdue", label: "Past dates" },
  { value: "upcoming", label: "Upcoming" },
  { value: "none", label: "No date" },
];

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
  tasks,
  editTask,
  toggleTask,
  inProject,
}: Pick<WorkProps, "workspace" | "editTask" | "toggleTask"> & { tasks: Task[]; inProject?: boolean }) {
  return (
    <Table className="relay-tasks" aria-label="Tasks">
      <TableHeader>
        <TableRow>
          <TableHead>Task</TableHead>
          <TableHead>Assignee</TableHead>
          <TableHead>Due date</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tasks.map((task) => {
          const done = task.status === "done";
          const project = workspace.projects.find((item) => item.id === task.projectId);
          const owner = workspace.members.find((member) => member.id === task.assigneeId);
          const toggleId = `relay-toggle-${task.id}`;
          return (
            <TableRow key={task.id} data-status={task.status}>
              <TableCell>
                <div className="relay-task">
                  <Checkbox
                    id={toggleId}
                    aria-label={`${done ? "Reopen" : "Complete"} ${task.title}`}
                    checked={done}
                    onCheckedChange={() => toggleTask(task, toggleId)}
                  />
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
                    {!inProject && <span className="relay-task-project">{project?.name}</span>}
                  </div>
                </div>
              </TableCell>
              <TableCell>{owner?.name ?? "Unassigned"}</TableCell>
              <TableCell>
                <TaskDate task={task} />
              </TableCell>
              <TableCell>{taskStatuses.find((item) => item.value === task.status)?.label}</TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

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
          id="relay-add-task"
          onClick={(event) => editTask(undefined, filters.project, event.currentTarget.id)}
        >
          <PlusIcon /> New task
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
        <div className="relay-task-count">
          <output>
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
          </output>
          {filtered && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                router.push(tasksHref(), { scroll: false });
                document.getElementById("relay-heading")?.focus();
              }}
            >
              Reset filters
            </Button>
          )}
        </div>
        {tasks.length ? (
          <TaskList {...work} tasks={tasks} />
        ) : (
          <EmptyState
            title="No matching tasks"
            description="Change or reset your filters to see more tasks."
          />
        )}
      </div>
    </>
  );
}
