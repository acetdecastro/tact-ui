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
  Guides: ["Layout patterns", "Theming", "Accessibility"],
};
export const groups = {
  Layout: ["Container", "Stack", "Inline", "Divider", "Card", "Collapsible", "Tabs"],
  Information: ["Text", "Heading", "Metric", "ListRow", "Avatar", "Progress", "Status", "Notice"],
  Actions: ["Button", "IconButton", "Link"],
  Forms: [
    "Field",
    "Label",
    "TextInput",
    "Textarea",
    "NumberField",
    "Checkbox",
    "Select",
    "Combobox",
    "Autocomplete",
    "SegmentedControl",
    "Switch",
  ],
  Overlays: ["Dialog", "AlertDialog", "Drawer", "Popover", "Menu", "Tooltip", "Toast"],
  Data: ["Table", "EmptyState", "Skeleton", "Pagination"],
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
