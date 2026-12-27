import {
  Avatar,
  ChevronRightIcon,
  EmptyState,
  Metric,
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
import { type Filters, filterTasks, openByDeadline, progress, stats, type Task } from "./model";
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
  const open = openByDeadline(workspace);

  function taskMetric(label: string, filters: Partial<Filters>) {
    return (
      <Link href={tasksHref(filters)}>
        <Metric label={label} value={filterTasks(workspace, filters).length} />
      </Link>
    );
  }

  function health() {
    return (
      <>
        <div className="relay-metrics">
          <Link href={projectsHref("", "active")}>
            <Metric label="Active projects" value={stats(workspace).active} />
          </Link>
          {taskMetric("Overdue tasks", { status: "open", due: "overdue" })}
          {taskMetric("Tasks done", { status: "done" })}
        </div>
        <Breakdown group="Project" measure="Tasks completed">
          {workspace.projects.map((project) => {
            const { done, total } = progress(workspace, project.id);
            return (
              <ReportRow
                key={project.id}
                label={project.name}
                href={projectsHref(project.id)}
                next={open.find((task) => task.projectId === project.id)}
              >
                <TaskProgress done={done} total={total} />
                <span>{total ? `${done} of ${total}` : "No tasks"}</span>
              </ReportRow>
            );
          })}
        </Breakdown>
      </>
    );
  }

  function workload() {
    const people = [...workspace.members, { id: "unassigned", name: "Unassigned" }].map((member) => ({
      ...member,
      tasks: open.filter((task) => (task.assigneeId ?? "unassigned") === member.id),
    }));
    const maximum = Math.max(1, ...people.map(({ tasks }) => tasks.length));
    return (
      <>
        <div className="relay-metrics">
          {taskMetric("Open tasks", { status: "open" })}
          {taskMetric("In progress", { status: "in-progress" })}
          {taskMetric("Unassigned", { status: "open", assignee: "unassigned" })}
        </div>
        <Breakdown group="Assignee" measure="Open tasks">
          {people.map(({ id, name, tasks }) => (
            <ReportRow
              key={id}
              label={name}
              href={tasksHref({ assignee: id, status: "open" })}
              next={tasks[0]}
              avatar={
                <Avatar
                  name={name}
                  size="sm"
                  aria-hidden="true"
                  fallback={id === "unassigned" ? <UsersIcon size={16} /> : undefined}
                />
              }
            >
              <Progress
                className="relay-progress"
                aria-hidden="true"
                value={tasks.length}
                max={maximum}
              />
              <span>{tasks.length} open</span>
            </ReportRow>
          ))}
        </Breakdown>
      </>
    );
  }

  function deadlines() {
    return (
      <>
        <div className="relay-metrics">
          {taskMetric("Overdue", { status: "open", due: "overdue" })}
          {taskMetric("Due today", { status: "open", due: "today" })}
          {taskMetric("Upcoming", { status: "open", due: "upcoming" })}
        </div>
        {open.length ? (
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
