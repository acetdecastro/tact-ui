import type { Project, Task, TaskPatch, Workspace } from "./model";

export type WorkProps = {
  workspace: Workspace;
  saving: boolean;
  pendingIds: ReadonlySet<string>;
  pendingProjects: ReadonlySet<string>;
  editProject: (project?: Project, target?: string) => void;
  editTask: (task?: Task, projectId?: string, target?: string) => void;
  updateTasks: (tasks: Task[], patch: TaskPatch) => void;
  toggleTask: (task: Task, target: string) => void;
};
