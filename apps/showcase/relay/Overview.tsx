import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CheckIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  Metric,
  PlusIcon,
} from "@tact-ui/react";
import Link from "next/link";
import { useState } from "react";
import { projectsHref, tasksHref } from "./links";
import { filterTasks, formatDate, progress, stats, TODAY, type Task } from "./model";
import { TaskProgress } from "./TaskProgress";
import type { WorkProps } from "./ui";

const today = { status: "open", due: "today" };

function Spotlight({
  workspace,
  saving,
  pendingIds,
  task,
  toggleTask,
  editTask,
}: WorkProps & { task: Task }) {
  const project = workspace.projects.find((project) => project.id === task.projectId);
  if (!project) return null;
  const { done, total } = progress(workspace, project.id);
  const assignee = workspace.members.find((person) => person.id === task.assigneeId);
  const complete = task.status === "done";
  const deadline =
    task.due === TODAY
      ? "Due today"
      : task.due && task.due < TODAY
        ? `Overdue · ${formatDate(task.due)}`
        : formatDate(task.due);
  return (
    <Card>
      <CardHeader className="relay-section-heading">
        <CardTitle>
          <h2>
            <Link href={projectsHref(project.id)}>
              {project.name}
              <ChevronRightIcon size={16} />
            </Link>
          </h2>
        </CardTitle>
        <span>
          {done} of {total}
        </span>
      </CardHeader>
      <CardContent>
        <TaskProgress done={done} total={total} />
        <div className="relay-next">
          <button
            type="button"
            id={`relay-preview-${task.id}`}
            onClick={(event) => editTask(task, undefined, event.currentTarget.id)}
          >
            {task.title}
          </button>
          <p>
            {assignee?.name ?? "Unassigned"} · {complete ? "Done" : deadline}
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          id={`relay-complete-${task.id}`}
          loading={pendingIds.includes(task.id)}
          disabled={saving}
          onClick={(event) => toggleTask(task, event.currentTarget.id)}
          aria-label="Complete task"
          aria-describedby={`relay-preview-${task.id}`}
          aria-pressed={complete}
          alternate={{
            when: complete,
            content: (
              <>
                <CheckIcon /> Complete
              </>
            ),
          }}
        >
          Complete task
        </Button>
      </CardFooter>
    </Card>
  );
}

export function Overview(work: WorkProps) {
  const { workspace, editTask } = work;
  const totals = stats(workspace);
  const due = filterTasks(workspace, today);
  // Keep the completed item in place so its final progress and toggle remain visible.
  const [selected, setSelected] = useState<string>();
  const focus =
    workspace.tasks.find((task) => task.id === selected) ??
    due[0] ??
    workspace.tasks.find((task) => task.status !== "done");
  const remaining = focus && progress(workspace, focus.projectId);
  const project = workspace.projects.find((item) => item.id === focus?.projectId);
  return (
    <>
      <div className="relay-heading">
        <h1 id="relay-heading" tabIndex={-1}>
          Overview
        </h1>
        <Button
          variant="secondary"
          data-kubai-trigger
          id="relay-add-task"
          onClick={(event) => editTask(undefined, undefined, event.currentTarget.id)}
        >
          <PlusIcon motion size={16} /> New task
        </Button>
      </div>
      <div className="relay-metrics">
        <Link href={tasksHref(today)}>
          <Metric label="Due today" value={totals.due} />
        </Link>
        <Link href={projectsHref("", "active")}>
          <Metric label="Active projects" value={totals.active} />
        </Link>
        <Link href={tasksHref({ status: "done" })}>
          <Metric label="Tasks done" value={totals.done} />
        </Link>
      </div>
      <div className="relay-today">
        {focus ? (
          <Spotlight
            {...work}
            task={focus}
            toggleTask={(task, target) => {
              setSelected(task.id);
              work.toggleTask(task, target);
            }}
          />
        ) : (
          <section>
            <h2>All tasks complete</h2>
            <Link className="relay-text-link" href={projectsHref()}>
              Review projects
            </Link>
          </section>
        )}
        <section className="relay-queue">
          <h2>Due today</h2>
          {due.length ? (
            <ul>
              {due.map((task) => (
                <li key={task.id}>
                  <button
                    type="button"
                    aria-pressed={task.id === focus?.id}
                    onClick={() => {
                      setSelected(task.id);
                      requestAnimationFrame(() =>
                        document.getElementById(`relay-complete-${task.id}`)?.focus(),
                      );
                    }}
                  >
                    <span>{task.title}</span>
                    <small>
                      {workspace.projects.find((project) => project.id === task.projectId)?.name}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              <CircleCheckIcon /> Nothing left for today.
            </p>
          )}
        </section>
      </div>
      {project && remaining && (
        <p className="relay-caption">
          {remaining.status === "complete"
            ? `${project.name} is complete.`
            : `${remaining.total - remaining.done === 1 ? "One task" : `${remaining.total - remaining.done} tasks`} left on ${project.name}.`}
        </p>
      )}
    </>
  );
}
