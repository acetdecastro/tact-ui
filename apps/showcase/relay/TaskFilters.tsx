import { Button, Dialog, Field, FilterIcon, Select, Stack } from "@tact-ui/react";
import { type RefObject, useRef, useState } from "react";
import { assignees, taskStatuses } from "./Editors";
import { emptyFilters, type Filters, type Workspace } from "./model";

export const dates = [
  { value: "all", label: "All dates" },
  { value: "today", label: "Today" },
  { value: "overdue", label: "Past dates" },
  { value: "upcoming", label: "Upcoming" },
  { value: "none", label: "No date" },
];
const orders = [
  { value: "default", label: "Default order" },
  { value: "title-asc", label: "Task A–Z" },
  { value: "title-desc", label: "Task Z–A" },
  { value: "due-asc", label: "Earliest due first" },
  { value: "due-desc", label: "Latest due first" },
];

type Choices = {
  workspace: Workspace;
  filters: Filters;
  onChange: (next: Filters) => void;
};

export function TaskFilterFields({
  workspace,
  filters,
  onChange,
  labeled,
}: Choices & { labeled?: boolean }) {
  function field(key: keyof Filters, label: string, options: typeof dates) {
    const control = (
      <Select
        aria-label={label}
        value={filters[key] || "all"}
        options={options}
        onValueChange={(value) => onChange({ ...filters, [key]: value === "all" ? "" : value })}
      />
    );
    return labeled ? <Field label={label}>{control}</Field> : control;
  }
  return (
    <>
      {field("project", "Project", [
        { value: "all", label: "All projects" },
        ...workspace.projects.map(({ id, name }) => ({ value: id, label: name })),
      ])}
      {field("assignee", "Assignee", [
        { value: "all", label: "All assignees" },
        ...assignees(workspace),
      ])}
      {field("due", "Due date", dates)}
      {field("status", "Status", [
        { value: "all", label: "All statuses" },
        { value: "open", label: "Open" },
        ...taskStatuses,
      ])}
    </>
  );
}

type SortProps = { order: string; onSort: (value: string) => void };

export function TaskOrder({ order, onSort }: SortProps) {
  return <Select aria-label="Sort tasks" value={order} options={orders} onValueChange={onSort} />;
}

// Draft the entire query locally so Escape and the close button always cancel it.
// Keep the dialog mounted across rotations and restore focus to the desktop search if needed.
export function TaskFilterSheet({
  workspace,
  filters,
  onChange,
  order,
  onSort,
  searchInput,
}: Choices & SortProps & { searchInput: RefObject<HTMLInputElement | null> }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [sort, setSort] = useState(order);
  return (
    <Dialog
      className="record-sheet relay-filter-sheet"
      title="Filters and sort"
      trigger={
        <Button
          ref={trigger}
          variant="secondary"
          className="relay-filter-trigger"
          aria-description={orders.find((item) => item.value === order)?.label}
        >
          <FilterIcon size={16} /> Filters and sort
        </Button>
      }
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDraft(filters);
          setSort(order);
        }
        setOpen(next);
      }}
      finalFocus={() => (trigger.current?.offsetWidth ? trigger.current : searchInput.current)}
      footer={
        <>
          <Button
            variant="ghost"
            onClick={() => {
              setDraft(emptyFilters);
              setSort("default");
            }}
          >
            Reset
          </Button>
          <Button
            onClick={() => {
              onSort(sort);
              if (draft !== filters) onChange(draft);
              setOpen(false);
            }}
          >
            Apply
          </Button>
        </>
      }
    >
      <Stack gap="sm">
        <TaskFilterFields workspace={workspace} filters={draft} onChange={setDraft} labeled />
        <Field label="Sort tasks">
          <TaskOrder order={sort} onSort={setSort} />
        </Field>
      </Stack>
    </Dialog>
  );
}
