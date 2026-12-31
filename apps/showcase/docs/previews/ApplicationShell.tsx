"use client";
import { useRef, useState, type ReactNode } from "react";
import {
  Button,
  Drawer,
  FolderIcon,
  Heading,
  Inline,
  ListRow,
  MenuIcon,
  Sidebar,
  Stack,
  Text,
  UsersIcon,
} from "@tact-ui/react";

type Section = { id: string; name: string; icon: ReactNode; content: ReactNode };

export function ApplicationShell({ sections, title }: { sections: Section[]; title: string }) {
  const [selected, setSelected] = useState(sections[0]?.id);
  const [open, setOpen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const active = sections.find(({ id }) => id === selected) ?? sections[0];
  if (!active) return null;

  const navigation = (
    <nav aria-label={title}>
      <Stack gap="xs">
        {sections.map(({ id, name, icon }) => (
          <Button
            key={id}
            style={{ justifyContent: "start" }}
            variant={active.id === id ? "secondary" : "ghost"}
            aria-current={active.id === id ? "page" : undefined}
            onClick={() => {
              setSelected(id);
              setOpen(false);
            }}
          >
            {icon} {name}
          </Button>
        ))}
      </Stack>
    </nav>
  );

  return (
    <div style={{ containerType: "inline-size", width: "100%" }}>
      <style>{`
        .workspace-frame { display: flex; gap: var(--tact-space-6); }
        .workspace-frame > aside { width: 11rem; flex: none; }
        .workspace-frame .workspace-trigger { display: none; }
        @container (width < 32rem) {
          .workspace-frame > aside { display: none; }
          .workspace-frame .workspace-trigger { display: inline-flex; }
        }
      `}</style>
      <div className="workspace-frame">
        <Sidebar aria-label="Workspace">
          <Text tone="secondary" size="label">
            {title}
          </Text>
          {navigation}
        </Sidebar>
        <Stack style={{ flex: 1, paddingBlock: "var(--tact-space-3)" }}>
          <Inline>
            <Drawer
              title={title}
              side="left"
              open={open}
              onOpenChange={setOpen}
              finalFocus={heading}
              trigger={
                <Button className="workspace-trigger" variant="secondary" size="sm">
                  <MenuIcon size={16} /> Sections
                </Button>
              }
            >
              {navigation}
            </Drawer>
            <Heading level={3} ref={heading} tabIndex={-1}>
              {active.name}
            </Heading>
          </Inline>
          {active.content}
        </Stack>
      </div>
    </div>
  );
}

export default function ShellExample() {
  return (
    <ApplicationShell
      title="Forma Studio"
      sections={[
        {
          id: "work",
          name: "Projects",
          icon: <FolderIcon size={16} />,
          content: (
            <Stack gap="none">
              <ListRow title="Website launch" description="2 open tasks" />
              <ListRow title="Field guide" description="5 open tasks" />
            </Stack>
          ),
        },
        {
          id: "team",
          name: "People",
          icon: <UsersIcon size={16} />,
          content: (
            <Stack gap="none">
              <ListRow title="Mia Santos" description="Owner" />
              <ListRow title="Kai Reyes" description="Editor" />
            </Stack>
          ),
        },
      ]}
    />
  );
}
