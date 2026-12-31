import {
  Avatar,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CheckIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  EditIcon,
  UsersIcon,
} from "@tact-ui/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { projectsHref, tasksHref } from "./links";
import { formatDate, type ProjectSummary, summarizeProjects, TODAY, type Task } from "./model";
import { TaskPrompt } from "./TaskPrompt";
import { MetricLink } from "./MetricLink";
import { TaskProgress } from "./TaskProgress";
import type { WorkProps } from "./ui";

const today = { status: "open", due: "today" };

function Spotlight({
  workspace,
  saving,
  pendingIds,
  pendingProjects,
  task,
  summary,
  toggleTask,
  editTask,
  nextTask,
}: WorkProps & { task: Task; summary: ProjectSummary; nextTask?: () => void }) {
  const {
    project,
    counts: { done, total },
  } = summary;
  const assignee = workspace.members.find((person) => person.id === task.assigneeId);
  const pending = pendingIds.has(task.id);
  const complete = task.status === "done" && !pending;
  const deadline =
    task.due === TODAY
      ? "Due today"
      : task.due && task.due < TODAY
        ? `Overdue · ${formatDate(task.due)}`
        : formatDate(task.due);
  return (
    <Card id="relay-spotlight">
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
        <TaskProgress done={done} total={total} pending={pendingProjects.has(project.id)} />
        <div className="relay-next">
          <button
            type="button"
            id={`relay-preview-${task.id}`}
            aria-description="Edit task"
            onClick={(event) => editTask(task, undefined, event.currentTarget.id)}
          >
            {task.title} <EditIcon size={16} />
          </button>
          <p>
            {assignee?.name ?? "Unassigned"} · {pending ? "Saving…" : complete ? "Done" : deadline}
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          id={`relay-complete-${task.id}`}
          loading={pending}
          disabled={saving}
          onClick={(event) => toggleTask(task, event.currentTarget.id)}
          aria-label="Complete task"
          aria-describedby={`relay-preview-${task.id}`}
          aria-pressed={complete}
          title={complete ? "Reopen task" : undefined}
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
        {complete && nextTask && (
          <Button size="sm" variant="ghost" onClick={nextTask}>
            Next task <ChevronRightIcon size={16} />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export function Overview(work: WorkProps) {
  const { workspace, editTask } = work;
  const { totals, due, projects } = useMemo(() => summarizeProjects(workspace), [workspace]);
  // Keep the completed item in place so its final progress and toggle remain visible.
  const [selected, setSelected] = useState<string>();
  const names = useMemo(
    () => new Map(workspace.members.map(({ id, name }) => [id, name])),
    [workspace.members],
  );
  function choose(task: Task) {
    setSelected(task.id);
    requestAnimationFrame(() => document.getElementById(`relay-complete-${task.id}`)?.focus());
  }
  const focus =
    (selected ? workspace.tasks.find((task) => task.id === selected) : undefined) ??
    due[0] ??
    workspace.tasks.find((task) => task.status !== "done");
  const summary = focus && projects.get(focus.projectId);
  const remaining = summary?.counts;
  const project = summary?.project;
  return (
    <>
      <div className="relay-heading">
        <h1 id="relay-heading" tabIndex={-1}>
          Overview
        </h1>
        {workspace.tasks.length > 0 && <TaskPrompt editTask={editTask} secondary />}
      </div>
      <div className="relay-metrics">
        <MetricLink href={tasksHref(today)} label="Due today" value={totals.due} />
        <MetricLink href={projectsHref("", "active")} label="Active projects" value={totals.active} />
        <MetricLink href={tasksHref({ status: "done" })} label="Tasks done" value={totals.done} />
      </div>
      {!workspace.tasks.length ? (
        <TaskPrompt firstUse editTask={editTask} />
      ) : (
        <div className="relay-today">
          {focus && summary ? (
            <Spotlight
              {...work}
              task={focus}
              summary={summary}
              nextTask={due.length ? () => choose(due[0]) : undefined}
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
                {due.map((task) => {
                  const name = task.assigneeId && names.get(task.assigneeId);
                  const owner = name ?? "Unassigned";
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        aria-pressed={task.id === focus?.id}
                        aria-controls="relay-spotlight"
                        aria-description={`Show task · ${owner}`}
                        title={owner}
                        onClick={() => choose(task)}
                      >
                        <Avatar
                          size="sm"
                          aria-hidden="true"
                          name={owner}
                          fallback={name ? undefined : <UsersIcon size={16} />}
                        />
                        <span className="relay-queue-task">
                          <span>{task.title}</span>
                          <small>{projects.get(task.projectId)?.project.name}</small>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p>
                <CircleCheckIcon /> Nothing left for today.
              </p>
            )}
          </section>
        </div>
      )}
      {project && remaining && !work.pendingProjects.has(project.id) && (
        <p className="relay-caption">
          {remaining.status === "complete"
            ? `${project.name} is complete.`
            : `${remaining.total - remaining.done === 1 ? "One task" : `${remaining.total - remaining.done} tasks`} left on ${project.name}.`}
        </p>
      )}
    </>
  );
}
