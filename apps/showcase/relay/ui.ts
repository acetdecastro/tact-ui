import type { Project, Task, Workspace } from "./model";

export type WorkProps = {
  workspace: Workspace;
  editProject: (project?: Project, target?: string) => void;
  editTask: (task?: Task, projectId?: string, target?: string) => void;
  toggleTask: (task: Task, target: string) => void;
};
