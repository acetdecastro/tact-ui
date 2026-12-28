"use client";
import {
  ArrowUpRightIcon,
  IconButton,
  Inline,
  Menu,
  MoreHorizontalIcon,
  RotateCcwIcon,
  TrashIcon,
} from "@tact-ui/react";
import { useState } from "react";

export function MenuExample() {
  const [archived, setArchived] = useState(false);
  return (
    <Inline>
      <output>{archived ? "Archived" : "In library"}</output>
      <Menu
        align="end"
        trigger={
          <IconButton aria-label="Book actions">
            <MoreHorizontalIcon />
          </IconButton>
        }
        items={[
          { type: "label", label: "The Creative Act" },
          { label: "Open reader", href: "/examples/reader", icon: <ArrowUpRightIcon size={16} /> },
          {
            label: "Restore",
            disabled: !archived,
            onClick: () => setArchived(false),
            icon: <RotateCcwIcon size={16} />,
          },
          { type: "separator" },
          {
            label: "Archive",
            disabled: archived,
            destructive: true,
            onClick: () => setArchived(true),
            icon: <TrashIcon size={16} />,
          },
        ]}
      />
    </Inline>
  );
}
