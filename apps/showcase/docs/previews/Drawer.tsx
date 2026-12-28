"use client";
import { Button, DialogClose, Drawer, Link, Stack, Text } from "@tact-ui/react";

export function DrawerExample() {
  return (
    <Drawer
      title="Your library"
      trigger={<Button>Open library</Button>}
      side="right"
      size="sm"
      footer={<DialogClose>Done</DialogClose>}
    >
      <Stack gap="sm">
        <Text tone="muted" size="label">
          Continue reading
        </Text>
        <Link href="/examples/reader">The Creative Act</Link>
        <Text tone="secondary">Rick Rubin · 14 min today</Text>
      </Stack>
    </Drawer>
  );
}
