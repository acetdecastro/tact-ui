import { useSave } from "../components/useSave";
import {
  Button,
  Combobox,
  DateField,
  Dialog,
  Drawer,
  DialogClose,
  Field,
  Select,
  Textarea,
  TextInput,
} from "@tact-ui/react";
import { type FormEvent, useRef, useState } from "react";
import { type Change, isDate, type Project, type Task, TODAY, type Workspace } from "./model";
import "./work.css";

export const taskStatuses = [
  { value: "todo", label: "To do" },
  { value: "in-progress", label: "In progress" },
  { value: "done", label: "Done" },
] as const;

export function assignees(workspace: Workspace) {
  return [
    ...workspace.members.map(({ id, name }, index) => ({
      value: id,
      label: index === 0 ? `${name} (you)` : name,
    })),
    { value: "unassigned", label: "Unassigned" },
  ];
}

type Editor = { kind: "project"; project?: Project } | { kind: "task"; task?: Task; projectId?: string };

type Save = (change: Change, message: string, target: string) => void;

export function useEditors(workspace: Workspace, onSave: Save) {
  // Keep the current fields mounted during the exit animation.
  const [editor, setEditor] = useState<(Editor & { target: string }) | null>(null);
  const [open, setOpen] = useState(false);
  const attempt = useSave("relay", () => setOpen(false));
  const [error, setError] = useState<{ field: "name" | "project" | "due"; message: string } | null>(
    null,
  );
  const [formKey, setFormKey] = useState(0);
  const first = useRef<HTMLInputElement>(null);
  const projectField = useRef<HTMLInputElement>(null);
  const dateField = useRef<HTMLInputElement>(null);

  function show(next: Editor, target = document.activeElement?.id || "relay-heading") {
    setError(null);
    setFormKey((key) => key + 1);
    setEditor({ ...next, target });
    setOpen(true);
  }

  const project = editor?.kind === "project" ? editor.project : undefined;
  const task = editor?.kind === "task" ? editor.task : undefined;
  const editing = !!(project || task);
  const Panel = editing ? Drawer : Dialog;
  const projectId = editor?.kind === "task" ? (task?.projectId ?? editor.projectId) : undefined;
  const initialProject =
    workspace.projects.find((item) => item.id === projectId) ?? workspace.projects[0];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || !open) return;
    const data = new FormData(event.currentTarget);
    const name = first.current?.value.trim();
    if (!name) {
      setError({
        field: "name",
        message: editor.kind === "project" ? "Enter a project name." : "Enter a task title.",
      });
      first.current?.focus();
      return;
    }
    function save(...args: Parameters<Save>) {
      attempt.submit(() => {
        onSave(...args);
        setOpen(false);
      });
    }
    if (editor.kind === "project") {
      if (
        workspace.projects.some(
          (item) => item.id !== project?.id && item.name.toLowerCase() === name.toLowerCase(),
        )
      ) {
        setError({ field: "name", message: "A project already has this name. Choose another." });
        first.current?.focus();
        return;
      }
      const description = String(data.get("description") ?? "").trim();
      if (name !== project?.name || description !== project.description) {
        return save(
          { kind: "project", project: { id: project?.id ?? crypto.randomUUID(), name, description } },
          project ? "Project updated." : "Project created.",
          editor.target,
        );
      }
    } else {
      const destination = workspace.projects.find((item) => item.id === data.get("project"));
      if (!destination) {
        setError({ field: "project", message: "Choose a project from the list." });
        projectField.current?.focus();
        return;
      }
      const due = dateField.current?.value || null;
      if (dateField.current?.validity.valid === false || (due && !isDate(due))) {
        setError({ field: "due", message: "Enter a valid date or clear this field." });
        dateField.current?.focus();
        return;
      }
      const assigneeId =
        workspace.members.find((member) => member.id === data.get("assignee"))?.id ?? null;
      const status = taskStatuses.find((item) => item.value === data.get("status"))?.value ?? "todo";
      if (
        name !== task?.title ||
        due !== task.due ||
        status !== task.status ||
        assigneeId !== task.assigneeId ||
        destination.id !== task.projectId
      ) {
        return save(
          {
            kind: "task",
            task: {
              id: task?.id ?? crypto.randomUUID(),
              title: name,
              projectId: destination.id,
              assigneeId,
              due,
              status,
            },
          },
          task ? "Task updated." : "Task created.",
          editor.target,
        );
      }
    }
    attempt.cancel();
    setOpen(false);
  }

  return {
    editProject: (project?: Project, target?: string) => show({ kind: "project", project }, target),
    editTask: (task?: Task, projectId?: string, target?: string) =>
      show({ kind: "task", task, projectId }, target),
    dialogs: editor && (editor.kind === "project" || initialProject) && (
      <Panel
        title={`${editing ? "Edit" : "New"} ${editor.kind}`}
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : attempt.dismiss())}
        initialFocus={first}
        finalFocus={() => {
          // A fast second action can already have moved focus during the exit fade.
          if (document.activeElement?.closest(".relay-shell, .tact-toast")) return false;
          return document.getElementById(editor.target) ?? document.getElementById("relay-heading");
        }}
        className="relay-editor"
        footer={
          <>
            <DialogClose variant="ghost">Cancel</DialogClose>
            <Button loading={attempt.pending} type="submit" form="relay-editor-form">
              {editing ? "Save changes" : `Create ${editor.kind}`}
            </Button>
          </>
        }
      >
        <form
          key={formKey}
          ref={attempt.bind}
          inert={attempt.pending}
          id="relay-editor-form"
          noValidate
          onSubmit={submit}
        >
          <Field
            label={editor.kind === "project" ? "Project name" : "Task title"}
            error={error?.field === "name" && error.message}
          >
            <TextInput
              ref={first}
              name="title"
              required
              autoComplete="off"
              maxLength={editor.kind === "project" ? 72 : 120}
              defaultValue={project?.name ?? task?.title}
              onValueChange={() => setError(null)}
            />
          </Field>
          {editor.kind === "project" ? (
            <Field label="Description (optional)">
              <Textarea
                name="description"
                rows={3}
                maxLength={240}
                defaultValue={project?.description}
              />
            </Field>
          ) : (
            <>
              <Field label="Project" error={error?.field === "project" && error.message}>
                <Combobox
                  name="project"
                  ref={projectField}
                  required
                  placeholder="Choose a project"
                  triggerLabel="Show projects"
                  groupBy={(item) =>
                    item.value === initialProject.id ? "Current project" : "Other projects"
                  }
                  items={workspace.projects.map(({ id, name }) => ({ value: id, label: name }))}
                  defaultValue={initialProject.id}
                  onValueChange={() => setError(null)}
                />
              </Field>
              <Field label="Assignee">
                <Select
                  name="assignee"
                  options={assignees(workspace)}
                  defaultValue={task ? (task.assigneeId ?? "unassigned") : workspace.members[0].id}
                />
              </Field>
              <div className="relay-deadline">
                <Field label="Due date" error={error?.field === "due" && error.message}>
                  <DateField
                    presets={[
                      { label: "Today", days: 0 },
                      { label: "Tomorrow", days: 1 },
                      { label: "In a week", days: 7 },
                    ]}
                    today={TODAY}
                    ref={dateField}
                    name="due"
                    defaultValue={task ? (task.due ?? "") : TODAY}
                    onValueChange={() => setError(null)}
                  />
                </Field>
                <Field label="Status">
                  <Select name="status" options={taskStatuses} defaultValue={task?.status ?? "todo"} />
                </Field>
              </div>
            </>
          )}
        </form>
        {attempt.feedback}
      </Panel>
    ),
  };
}
