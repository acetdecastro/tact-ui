"use client";
import { NavigationGroup } from "@tact-ui/react";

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
