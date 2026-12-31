import {
  Breadcrumbs,
  AvatarGroup,
  Drawer,
  Timeline,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EditIcon,
  EmptyState,
  IconButton,
  LayoutGridIcon,
  LayoutListIcon,
  PlusIcon,
  SegmentedControl,
  Stack,
} from "@tact-ui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { projectsHref } from "./links";
import {
  formatDate,
  openByDeadline,
  filterTasks,
  type ProjectSummary,
  type ProjectView,
  summarizeProjects,
} from "./model";
import { TaskPrompt } from "./TaskPrompt";
import { TaskProgress } from "./TaskProgress";
import { TaskList } from "./Tasks";
import type { WorkProps } from "./ui";
import "./work.css";

const states = { active: "Active", complete: "Complete", empty: "No tasks" };
const statusOptions = [
  { value: "", label: "All" },
  ...Object.entries(states).map(([value, label]) => ({ value, label })),
];
const viewOptions = [
  { value: "list", label: "List", icon: <LayoutListIcon size={16} /> },
  { value: "cards", label: "Cards", icon: <LayoutGridIcon size={16} /> },
];

function ProjectProgress({
  done,
  total,
  status,
  pending,
}: ProjectSummary["counts"] & { pending: boolean }) {
  return (
    <div className="relay-project-progress">
      <span>{pending ? "Saving…" : states[status]}</span>
      {total > 0 && (
        <>
          <span>
            {done} of {total}
          </span>
          <TaskProgress done={done} total={total} pending={pending} />
        </>
      )}
    </div>
  );
}

function Contributors({ project, contributors }: ProjectSummary) {
  return <AvatarGroup aria-label={`${project.name} contributors`} members={contributors} max={2} />;
}

function Detail({ summary, filter, ...work }: WorkProps & { summary: ProjectSummary; filter: string }) {
  const { project, counts } = summary;
  const tasks = filterTasks(work.workspace, { project: project.id });
  const deadlines = openByDeadline({ tasks }).filter((task) => task.due);
  const members = new Map(summary.contributors.map((person) => [person.id, person.name]));
  return (
    <>
      <Breadcrumbs
        className="relay-go-back"
        items={[
          <Link
            key="projects"
            href={projectsHref("", filter)}
            scroll={false}
            aria-label="Back to projects"
          >
            Projects
          </Link>,
          project.name,
        ]}
      />
      <Card>
        <CardHeader>
          <Stack gap="xs" className="relay-project-intro">
            <CardTitle>
              <h1 id="relay-heading" tabIndex={-1}>
                {project.name}
              </h1>
            </CardTitle>
            {project.description && (
              <CardDescription className="relay-project-description">
                {project.description}
              </CardDescription>
            )}
          </Stack>
          <CardAction>
            <Button
              id="relay-edit-project"
              variant="secondary"
              onClick={(event) => work.editProject(project, event.currentTarget.id)}
            >
              <EditIcon size={16} /> Edit project
            </Button>
          </CardAction>
        </CardHeader>
        {tasks.length ? (
          <CardContent>
            <Stack gap="md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Contributors {...summary} />
                {deadlines.length > 0 && (
                  <Drawer
                    title="Project deadlines"
                    description={project.name}
                    trigger={
                      <Button size="sm" variant="secondary">
                        View deadlines
                      </Button>
                    }
                  >
                    <Timeline
                      aria-label="Open tasks by deadline"
                      items={deadlines.map((task) => ({
                        id: task.id,
                        title: task.title,
                        detail: (task.assigneeId && members.get(task.assigneeId)) ?? "Unassigned",
                        dateTime: task.due ?? undefined,
                        time: formatDate(task.due),
                      }))}
                    />
                  </Drawer>
                )}
              </div>
              <ProjectProgress {...counts} pending={work.pendingProjects.has(project.id)} />
            </Stack>
          </CardContent>
        ) : null}
      </Card>
      <div className="relay-work">
        {tasks.length ? (
          <>
            <div className="relay-project-tasks">
              <h2>Tasks</h2>
              <TaskPrompt projectId={project.id} editTask={work.editTask} />
            </div>
            <TaskList {...work} tasks={tasks} inProject />
          </>
        ) : (
          <TaskPrompt firstUse projectId={project.id} editTask={work.editTask} />
        )}
      </div>
    </>
  );
}

type ProjectsProps = WorkProps & {
  projectId: string;
  filter: string;
  view: ProjectView;
  onViewChange: (view: ProjectView) => void;
};

export function Projects({ projectId, filter, view, onViewChange, ...work }: ProjectsProps) {
  const router = useRouter();
  const { workspace, editProject } = work;
  const summaries = useMemo(() => summarizeProjects(workspace).projects, [workspace]);
  const current = summaries.get(projectId);
  if (current) return <Detail {...work} summary={current} filter={filter} />;

  const projects = Array.from(summaries.values()).filter(
    ({ counts }) => !filter || counts.status === filter,
  );

  function renderProject(summary: ProjectSummary) {
    const { project, counts } = summary;
    const title = (
      <h2>
        <Link href={projectsHref(project.id, filter)} scroll={false}>
          {project.name}
        </Link>
      </h2>
    );
    const edit = (
      <IconButton
        id={`relay-edit-project-${project.id}`}
        aria-label={`Edit ${project.name}`}
        onClick={(event) => editProject(project, event.currentTarget.id)}
      >
        <EditIcon size={16} />
      </IconButton>
    );
    const status = <ProjectProgress {...counts} pending={work.pendingProjects.has(project.id)} />;

    if (view === "cards") {
      return (
        <Card>
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardAction>{edit}</CardAction>
            {project.description && <CardDescription>{project.description}</CardDescription>}
          </CardHeader>
          <CardContent>
            <Stack gap="sm">
              <Contributors {...summary} />
              {status}
            </Stack>
          </CardContent>
        </Card>
      );
    }

    return (
      <>
        <div className="relay-project-summary">
          <div>
            {title}
            {project.description && <p>{project.description}</p>}
          </div>
          {status}
        </div>
        {edit}
      </>
    );
  }

  return (
    <>
      <div className="relay-heading">
        <h1 id="relay-heading" tabIndex={-1}>
          Projects
        </h1>
        <Button
          data-kubai-trigger
          id="relay-add-project"
          onClick={(event) => editProject(undefined, event.currentTarget.id)}
        >
          <PlusIcon motion /> New project
        </Button>
      </div>
      <div className="relay-work">
        <div className="relay-project-tools">
          <SegmentedControl
            className="relay-project-states"
            aria-label="Project status"
            size="sm"
            options={statusOptions}
            value={filter}
            onValueChange={(next) => router.push(projectsHref("", next), { scroll: false })}
          />
          <SegmentedControl
            className="relay-project-views"
            aria-label="Project view"
            size="sm"
            options={viewOptions}
            value={view}
            onValueChange={(next) => onViewChange(next === "cards" ? "cards" : "list")}
          />
        </div>
        {projects.length ? (
          <ul className={view === "cards" ? "relay-project-grid" : "relay-project-list"}>
            {projects.map((summary) => (
              <li key={summary.project.id}>{renderProject(summary)}</li>
            ))}
          </ul>
        ) : (
          <EmptyState
            state="filtered"
            title="No matching projects"
            description="Select All to see every project."
            role="status"
          >
            <Button variant="ghost" onClick={() => router.push(projectsHref())}>
              Show all projects
            </Button>
          </EmptyState>
        )}
      </div>
    </>
  );
}
