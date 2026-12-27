"use client";
import { useState } from "react";
import {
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
