"use client";
import { useState } from "react";
import {
  FilterBar,
  AvatarGroup,
  Timeline,
  DataTable,
  DataTableRow,
  TableHeader,
  TableHead,
  TableBody,
  TableCell,
  FilterChip,
  Sidebar,
  NavigationGroup,
  CommandPalette,
  Breadcrumbs,
  Button,
  TextInput,
  DateRangePicker,
  MultiSelect,
  FileUpload,
  InputGroup,
  InlineEdit,
  ContextMenu,
  LineChart,
  Sparkline,
  Trend,
  Stack,
  Menu,
  FolderIcon,
} from "@tact-ui/react";

export function SidebarExample() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Sidebar aria-label="Example sidebar" collapsed={collapsed}>
      <Button
        variant="ghost"
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand projects" : "Collapse projects"}
        onClick={() => setCollapsed(!collapsed)}
      >
        <FolderIcon />
        {!collapsed && "Projects"}
      </Button>
      {!collapsed && <a href="/examples/relay?view=projects">Open projects</a>}
    </Sidebar>
  );
}

export function NavigationGroupExample() {
  return (
    <NavigationGroup label="Reports" defaultOpen>
      <li>
        <a href="/examples/relay?view=reports&report=health">Project health</a>
      </li>
      <li>
        <a href="/examples/relay?view=reports&report=workload">Team workload</a>
      </li>
    </NavigationGroup>
  );
}

export function BreadcrumbsExample() {
  return (
    <Breadcrumbs
      items={[
        <a key="home" href="/examples/relay">
          Relay
        </a>,
        <a key="reports" href="/examples/relay?view=reports">
          Reports
        </a>,
        "Deadlines",
      ]}
    />
  );
}

export function CommandPaletteExample() {
  const [message, setMessage] = useState("Choose a destination");
  return (
    <Stack>
      <CommandPalette
        trigger={<Button>Open commands</Button>}
        commands={["Overview", "Projects", "Tasks"].map((label) => ({
          id: label,
          label,
          onSelect: () => setMessage(label),
        }))}
      />
      <output>{message}</output>
    </Stack>
  );
}

export function InputGroupExample() {
  return (
    <InputGroup label="Contact">
      <TextInput aria-label="Name" placeholder="Name" />
      <TextInput type="email" aria-label="Email" placeholder="Email" />
    </InputGroup>
  );
}

export function DateRangePickerExample() {
  const [value, setValue] = useState({ start: "2027-01-04", end: "2027-01-18" });
  return <DateRangePicker value={value} onValueChange={setValue} />;
}

export function MultiSelectExample() {
  const [value, setValue] = useState(["Design"]);
  return (
    <MultiSelect
      label="Teams"
      value={value}
      onValueChange={setValue}
      options={["Design", "Engineering", "Research"].map((label) => ({ value: label, label }))}
    />
  );
}

export function FileUploadExample() {
  const [name, setName] = useState("");
  return (
    <Stack>
      <FileUpload
        label="Choose a local file"
        onChange={(event) => setName(event.target.files?.[0]?.name ?? "")}
      />
      <output>{name}</output>
    </Stack>
  );
}

export function LineChartExample() {
  return (
    <div style={{ width: "min(100%, 24rem)" }}>
      <LineChart
        label="Hours by month"
        points={[
          { label: "Jan", value: 14 },
          { label: "Feb", value: 9 },
          { label: "Mar", value: 21 },
          { label: "Apr", value: 18 },
        ]}
      />
    </div>
  );
}

export function SparklineExample() {
  return (
    <Sparkline label="Five sessions, 10, 20, 12, 23 and 15 minutes" values={[10, 20, 12, 23, 15]} />
  );
}

export function TrendExample() {
  return <Trend change={12} unit="%" label="vs last month" />;
}

export function InlineEditExample() {
  const [title, setTitle] = useState("Website launch");
  return <InlineEdit label="project name" value={title} onSave={setTitle} maxLength={72} />;
}

export function ContextMenuExample() {
  const [message, setMessage] = useState("Ready");
  const items = [
    { label: "Mark complete", onClick: () => setMessage("Completed") },
    { label: "Reopen", onClick: () => setMessage("Open") },
  ];
  return (
    <Stack>
      <ContextMenu
        trigger={
          <Button variant="secondary" onClick={() => setMessage("Opened")}>
            Review draft
          </Button>
        }
        items={items}
      />
      <Menu trigger={<Button variant="ghost">Actions</Button>} items={items} />
      <output>{message}</output>
    </Stack>
  );
}

export function FilterBarExample() {
  const [filters, setFilters] = useState(["Paid", "January"]);
  return filters.length ? (
    <FilterBar onClear={() => setFilters([])}>
      {filters.map((label) => (
        <FilterChip
          key={label}
          label={label}
          onRemove={() => setFilters(filters.filter((f) => f !== label))}
        />
      ))}
    </FilterBar>
  ) : (
    <Button onClick={() => setFilters(["Paid", "January"])}>Restore filters</Button>
  );
}
export function FilterChipExample() {
  const [active, setActive] = useState(true);
  return active ? (
    <FilterChip label="Overdue" onRemove={() => setActive(false)} />
  ) : (
    <Button onClick={() => setActive(true)}>Filter overdue</Button>
  );
}

export function AvatarGroupExample() {
  const [expanded, setExpanded] = useState(false);
  return (
    <Stack>
      <AvatarGroup
        aria-label="Contributors"
        max={expanded ? 4 : 2}
        members={[
          { id: "a", name: "Alex Reyes" },
          { id: "b", name: "Mia Santos" },
          { id: "c", name: "Theo Tan" },
          { id: "d", name: "Jon Lim" },
        ]}
      />
      <Button variant="secondary" size="sm" onClick={() => setExpanded(!expanded)}>
        {expanded ? "Collapse" : "Expand"}
      </Button>
    </Stack>
  );
}

export function TimelineExample() {
  const [paid, setPaid] = useState(false);
  return (
    <Stack>
      <Timeline
        aria-label="Invoice activity"
        items={[
          {
            id: "issued",
            title: "Invoice issued",
            time: "Jan 24",
            dateTime: "2027-01-24",
            detail: "Makati Press",
          },
          { id: "due", title: "Payment due", time: "Jan 29", dateTime: "2027-01-29" },
          ...(paid
            ? [{ id: "paid", title: "Payment received", time: "Jan 30", dateTime: "2027-01-30" }]
            : []),
        ]}
      />
      <Button onClick={() => setPaid(!paid)}>{paid ? "Undo" : "Mark as paid"}</Button>
    </Stack>
  );
}

export function DataTableExample() {
  const [width, setWidth] = useState(58);
  const [swap, setSwap] = useState(false);
  const [pin, setPin] = useState(false);
  return (
    <Stack>
      <Button size="sm" variant="secondary" disabled={pin} onClick={() => setSwap(!swap)}>
        Swap columns
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setPin(!pin)}>
        {pin ? "Unpin title" : "Pin title"}
      </Button>
      <DataTable
        aria-label="Books"
        columns={["Title", "Minutes"]}
        order={swap ? ["Minutes", "Title"] : []}
        pinned={pin ? "Title" : undefined}
        density="compact"
        resizable={["Title"]}
        onColumnResize={(_, delta) =>
          setWidth((previous) => Math.max(40, Math.min(70, previous + delta)))
        }
      >
        <TableHeader>
          <DataTableRow>
            <TableHead style={{ width: `${width}%` }}>Title</TableHead>
            <TableHead align="end">Minutes</TableHead>
          </DataTableRow>
        </TableHeader>
        <TableBody>
          <DataTableRow>
            <TableCell>Sea Glass</TableCell>
            <TableCell align="end">24</TableCell>
          </DataTableRow>
        </TableBody>
      </DataTable>
    </Stack>
  );
}
