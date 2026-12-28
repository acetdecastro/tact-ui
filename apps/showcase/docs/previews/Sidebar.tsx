"use client";
import { useState } from "react";
import { Sidebar, Button, FolderIcon } from "@tact-ui/react";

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
