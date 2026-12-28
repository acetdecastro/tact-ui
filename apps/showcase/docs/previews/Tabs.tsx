"use client";
import { Tabs, Text } from "@tact-ui/react";

export function TabsExample() {
  return (
    <Tabs
      aria-label="Reading list"
      items={[
        {
          value: "reading",
          label: "Reading",
          content: <Text as="p">The Creative Act · Rick Rubin</Text>,
        },
        {
          value: "next",
          label: "Up next",
          content: <Text as="p">Just Kids · Patti Smith</Text>,
        },
      ]}
    />
  );
}
