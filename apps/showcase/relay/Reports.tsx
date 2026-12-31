import {
  Avatar,
  ChevronRightIcon,
  EmptyState,
  Progress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  UsersIcon,
} from "@tact-ui/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { projectsHref, type Report, tasksHref } from "./links";
import {
  type Filters,
  filterTasks,
  openByDeadline,
  summarizeProjects,
  type Task,
  teamWorkload,
} from "./model";
import { MetricLink } from "./MetricLink";
import { TaskPrompt } from "./TaskPrompt";
import { TaskProgress } from "./TaskProgress";
import { TaskDate, TaskList } from "./Tasks";
import type { WorkProps } from "./ui";
import "./work.css";

function Breakdown({
  group,
  measure,
  children,
}: {
  group: string;
  measure: string;
  children: ReactNode;
}) {
  return (
    <Table className="relay-breakdown" aria-labelledby="relay-heading">
      <TableHeader>
        <TableRow>
          <TableHead>{group}</TableHead>
          <TableHead>{measure}</TableHead>
          <TableHead>Next due</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>{children}</TableBody>
    </Table>
  );
}

function ReportRow({
  label,
  href,
  next,
  avatar,
  children,
}: {
  label: string;
  href: string;
  next?: Task;
  avatar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <TableRow>
      <TableCell>
        <Link href={href}>
          {avatar}
          {label}
        </Link>
      </TableCell>
      <TableCell>
        <div className="relay-measure">{children}</div>
      </TableCell>
      <TableCell>
        <div className="relay-next-due">
          {next ? <TaskDate task={next} /> : "None"}
          <ChevronRightIcon size={16} />
        </div>
      </TableCell>
    </TableRow>
  );
}

export function Reports({ report, ...work }: WorkProps & { report: Report }) {
  const { workspace } = work;

  function taskMetric(label: string, filters: Partial<Filters>) {
    return (
      <MetricLink
        href={tasksHref(filters)}
        label={label}
        value={filterTasks(workspace, filters).length}
      />
    );
  }

  function health() {
    const { projects, totals } = summarizeProjects(workspace);
    return (
      <>
        <div className="relay-metrics">
          <MetricLink href={projectsHref("", "active")} label="Active projects" value={totals.active} />
          {taskMetric("Overdue tasks", { status: "open", due: "overdue" })}
          {taskMetric("Tasks done", { status: "done" })}
        </div>
        <Breakdown group="Project" measure="Tasks completed">
          {Array.from(projects.values(), ({ project, counts, next }) => {
            const { done, total } = counts;
            return (
              <ReportRow
                key={project.id}
                label={project.name}
                href={projectsHref(project.id)}
                next={next}
              >
                <TaskProgress done={done} total={total} pending={work.pendingProjects.has(project.id)} />
                <span>{total ? `${done} of ${total}` : "No tasks"}</span>
              </ReportRow>
            );
          })}
        </Breakdown>
      </>
    );
  }

  function workload() {
    const { people, maximum } = teamWorkload(workspace);
    return (
      <>
        <div className="relay-metrics">
          {taskMetric("Open tasks", { status: "open" })}
          {taskMetric("In progress", { status: "in-progress" })}
          {taskMetric("Unassigned", { status: "open", assignee: "unassigned" })}
        </div>
        <Breakdown group="Assignee" measure="Open tasks">
          {people.map(({ id, name, open, next }) => (
            <ReportRow
              key={id}
              label={name}
              href={tasksHref({ assignee: id, status: "open" })}
              next={next}
              avatar={
                <Avatar
                  name={name}
                  size="sm"
                  aria-hidden="true"
                  fallback={id === "unassigned" ? <UsersIcon size={16} /> : undefined}
                />
              }
            >
              <Progress className="relay-progress" aria-hidden="true" value={open} max={maximum} />
              <span>{open} open</span>
            </ReportRow>
          ))}
        </Breakdown>
      </>
    );
  }

  function deadlines() {
    const open = openByDeadline(workspace);
    return (
      <>
        <div className="relay-metrics">
          {taskMetric("Overdue", { status: "open", due: "overdue" })}
          {taskMetric("Due today", { status: "open", due: "today" })}
          {taskMetric("Upcoming", { status: "open", due: "upcoming" })}
        </div>
        {!workspace.tasks.length ? (
          <TaskPrompt firstUse editTask={work.editTask} />
        ) : open.length ? (
          <TaskList {...work} tasks={open} byDeadline />
        ) : (
          <EmptyState title="All tasks complete">
            <Link className="relay-text-link" href={tasksHref()}>
              Review tasks
            </Link>
          </EmptyState>
        )}
      </>
    );
  }

  return (
    <>
      <div className="relay-heading">
        <h1 id="relay-heading" tabIndex={-1}>
          {report.label}
        </h1>
      </div>
      <div className="relay-work">
        {report.id === "health" ? health() : report.id === "workload" ? workload() : deadlines()}
      </div>
    </>
  );
}
