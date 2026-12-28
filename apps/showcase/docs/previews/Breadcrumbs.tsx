"use client";
import { Breadcrumbs } from "@tact-ui/react";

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
