export const patternFiles = {
  "Sign in and setup": "SignIn",
  "Profile settings": "ProfileSettings",
  "Workspace access": "WorkspaceAccess",
  "Billing and plans": "PlanChange",
  "Application shell": "ApplicationShell",
  "Search and filters": "SearchRecords",
  "File attachments": "Attachments",
  "Offline recovery": "DraftRecovery",
  "Conflicting edits": "ResolveEdits",
} as const;

export type PatternName = keyof typeof patternFiles;

export function isPattern(name: string): name is PatternName {
  return Object.hasOwn(patternFiles, name);
}

export const sections = {
  "Start here": ["Getting started", "Installation", "Design philosophy"],
  Foundations: [
    "Design tokens",
    "Colors",
    "Typography",
    "Spacing",
    "Radius",
    "Elevation",
    "Motion",
    "Iconography",
  ],
  Guides: ["Layout patterns", "Theming", "Product themes", "Tailwind CSS", "Accessibility"],
  Patterns: Object.keys(patternFiles),
};
export const groups = {
  Navigation: ["Sidebar", "NavigationGroup", "Breadcrumbs", "CommandPalette"],
  Layout: ["Container", "Stack", "Inline", "Divider", "Card", "Collapsible", "Accordion", "Tabs"],
  Information: [
    "Text",
    "Kbd",
    "Heading",
    "Metric",
    "ListRow",
    "Avatar",
    "AvatarGroup",
    "Timeline",
    "Progress",
    "Status",
    "Notice",
  ],
  Actions: ["Button", "IconButton", "Link"],
  Forms: [
    "InputGroup",
    "DateRangePicker",
    "MultiSelect",
    "FileUpload",
    "InlineEdit",
    "Field",
    "Label",
    "TextInput",
    "Textarea",
    "NumberField",
    "DateField",
    "Calendar",
    "Checkbox",
    "Select",
    "Combobox",
    "Autocomplete",
    "SegmentedControl",
    "Switch",
  ],
  Overlays: ["Dialog", "AlertDialog", "Drawer", "Popover", "ContextMenu", "Menu", "Tooltip", "Toast"],
  Data: [
    "LineChart",
    "Sparkline",
    "Trend",
    "Table",
    "DataTable",
    "ActionBar",
    "FilterBar",
    "FilterChip",
    "EmptyState",
    "Skeleton",
    "Pagination",
  ],
};
export const examples = [
  ["marketing", "Folio", "Marketing"],
  ["reader", "Folio", "Reading tracker"],
  ["dashboard", "Ledger", "Overview"],
  ["invoices", "Ledger", "Invoices"],
  ["relay", "Relay", "Project management"],
];
export const slug = (s: string) =>
  s
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replaceAll(" ", "-");
export const allComponents = Object.values(groups).flat();
export const articles = Object.values(sections).flat();
export const links = [
  ...articles.map((name) => ({ name, href: `/docs/${slug(name)}` })),
  ...allComponents.map((name) => ({ name, href: `/components/${slug(name)}` })),
  ...examples.map(([route, brand, type]) => ({
    name: `${brand} · ${type}`,
    href: `/examples/${route}`,
  })),
];
