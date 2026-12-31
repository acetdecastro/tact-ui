import { Button, EmptyState, PlusIcon } from "@tact-ui/react";
import { ProjectFolder } from "./ProjectFolder";
import type { WorkProps } from "./ui";

export function TaskPrompt({
  editTask,
  projectId,
  firstUse,
  secondary,
}: Pick<WorkProps, "editTask"> & {
  projectId?: string;
  firstUse?: boolean;
  secondary?: boolean;
}) {
  const button = (
    <Button
      id={projectId ? "relay-add-project-task" : "relay-add-task"}
      variant={secondary && !firstUse ? "secondary" : "primary"}
      data-kubai-trigger
      onClick={(event) => editTask(undefined, projectId, event.currentTarget.id)}
    >
      <PlusIcon motion size={secondary ? 16 : 20} /> New task
    </Button>
  );
  if (!firstUse) return button;
  return (
    <EmptyState
      title={projectId ? "No tasks" : "No tasks yet"}
      description="Add your first task, choose an assignee and set a due date."
      icon={<ProjectFolder empty />}
    >
      {button}
    </EmptyState>
  );
}
