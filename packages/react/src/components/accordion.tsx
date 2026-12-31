"use client";

import { Accordion as Primitive } from "@base-ui/react/accordion";
import { ChevronRightIcon } from "../icons.js";
import { cn } from "../lib/utils.js";
import type { HeadingProps } from "./layout.js";

export interface AccordionProps
  extends Omit<Primitive.Root.Props<string>, "className" | "orientation" | "loopFocus"> {
  className?: string;
}

export function Accordion({ className, ...props }: AccordionProps) {
  return (
    <Primitive.Root<string>
      {...props}
      data-slot="accordion"
      className={cn("tact-accordion", className)}
    />
  );
}

export interface AccordionItemProps extends Omit<Primitive.Item.Props, "className" | "value"> {
  value: string;
  className?: string;
}

export function AccordionItem({ className, ...props }: AccordionItemProps) {
  return (
    <Primitive.Item
      {...props}
      data-slot="accordion-item"
      className={cn("tact-accordion-item", className)}
    />
  );
}

export interface AccordionTriggerProps extends Omit<Primitive.Trigger.Props, "className"> {
  headingLevel?: HeadingProps["level"];
  className?: string;
}

export function AccordionTrigger({
  headingLevel = 3,
  className,
  children,
  ...props
}: AccordionTriggerProps) {
  const Tag = `h${headingLevel}` as const;
  return (
    <Primitive.Header render={<Tag />} className="tact-accordion-heading">
      <Primitive.Trigger
        {...props}
        data-slot="accordion-trigger"
        className={cn("tact-accordion-trigger", className)}
      >
        <span>{children}</span>
        <ChevronRightIcon size={16} className="tact-accordion-indicator" />
      </Primitive.Trigger>
    </Primitive.Header>
  );
}

export interface AccordionPanelProps extends Omit<Primitive.Panel.Props, "className" | "render"> {
  className?: string;
}

export function AccordionPanel({ className, children, ...props }: AccordionPanelProps) {
  return (
    <Primitive.Panel
      {...props}
      data-slot="accordion-panel"
      className={cn("tact-accordion-panel", className)}
      // Skip controls during exit, then let hidden="until-found" support in-page search.
      render={(panel, state) => <div {...panel} inert={!state.open && !state.hidden} />}
    >
      <div className="tact-accordion-content">{children}</div>
    </Primitive.Panel>
  );
}
