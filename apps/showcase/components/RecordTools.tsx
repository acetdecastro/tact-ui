"use client";

import { IconButton, Menu, MoreHorizontalIcon, type MenuItem } from "@tact-ui/react";
import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { SavedViews } from "./SavedViews";
import { ColumnPicker, type useSelection } from "./Selection";
import { useNarrowLayout } from "./ResponsivePanel";

type Panel = "columns" | "views";
type Props = {
  noun: "tasks" | "invoices";
  selection: ReturnType<typeof useSelection>;
  hasRows: boolean;
  columns: Omit<ComponentProps<typeof ColumnPicker>, "panel">;
  views?: Omit<ComponentProps<typeof SavedViews>, "panel">;
  items?: MenuItem[];
};

export function RecordTools({ noun, selection, hasRows, views, columns, items = [] }: Props) {
  const [panel, setPanel] = useState<Panel | null>(null);
  // A background update can remove the last matching row while its column
  // controls are open. Undo should restore the data without reopening a panel.
  if ((panel === "columns" && !hasRows) || (panel === "views" && !views)) setPanel(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);
  const mobileOpener = useRef<HTMLButtonElement>(null);
  const narrow = useNarrowLayout();
  // Focus can outlive a menu command or a breakpoint change. Base UI
  // handles the panels themselves and their return targets.
  const last = useRef({ narrow, selecting: selection.mode });
  useLayoutEffect(() => {
    const previous = last.current;
    last.current = { narrow, selecting: selection.mode };
    if (previous.selecting !== selection.mode && narrow && hasRows) {
      (selection.mode ? selection.trigger : mobileOpener).current?.focus();
    } else if (
      narrow !== previous.narrow &&
      !panel &&
      hadFocus.current &&
      document.activeElement === document.body
    ) {
      (narrow ? mobileOpener.current : toolbar.current?.querySelector("button"))?.focus();
    }
  }, [hasRows, narrow, panel, selection.mode, selection.trigger]);

  function control(name: Panel) {
    return {
      open: panel === name,
      onOpenChange: (open: boolean) =>
        setPanel((current) => (open ? name : current === name ? null : current)),
      mobileOpener,
    };
  }

  const commands: MenuItem[] = [];
  if (views) commands.push({ label: "Saved views", onClick: () => setPanel("views") });
  if (hasRows) {
    commands.push(
      { label: "Visible columns", onClick: () => setPanel("columns") },
      { label: `Select ${noun}`, onClick: selection.start },
    );
  }
  if (items.length) commands.push({ type: "separator" }, ...items);

  return (
    <div
      className="selection-tools record-tools"
      ref={toolbar}
      data-selecting={selection.mode || undefined}
      onFocusCapture={() => {
        hadFocus.current = true;
      }}
      onBlurCapture={() => {
        hadFocus.current = false;
      }}
    >
      {!selection.mode && (
        <>
          {views && <SavedViews {...views} panel={control("views")} />}
          {hasRows && <ColumnPicker {...columns} panel={control("columns")} />}
          {narrow && !!commands.length && (
            <Menu
              trigger={
                <IconButton
                  className="record-menu"
                  ref={mobileOpener}
                  variant="secondary"
                  aria-label={noun === "tasks" ? "Task tools" : "Invoice tools"}
                >
                  <MoreHorizontalIcon />
                </IconButton>
              }
              items={commands}
            />
          )}
        </>
      )}
      {hasRows && selection.controls}
    </div>
  );
}
