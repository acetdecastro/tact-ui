"use client";

import type { ComponentType } from "react";
import * as previews from "./examples";

type Name = keyof typeof previews extends `${infer N}Example` ? N : never;
type Prop = [name: string, type: string, detail: string];
type Guide = {
  group: string;
  description: string;
  anatomy: string;
  props: Prop[];
  usage: string;
  accessibility: string;
  states: string;
};
type Entry = Guide & {
  Preview: ComponentType;
};

const content: Prop = ["children", "ReactNode", "Content in reading order."];
const gap: Prop = [
  "gap",
  "none | xs | sm | md | lg | xl",
  "Defaults to md. Steps are 0, 4, 8, 16, 24 and 32 logical units.",
];
const buttonVariant: Prop = [
  "variant",
  "primary | secondary | ghost | destructive",
  "Defaults to primary.",
];
const buttonProps: Prop[] = [
  ["size", "sm | md | lg", "Defaults to md. Compact density adjusts the medium size."],
  [
    "alternate",
    "{ when: boolean, content: ReactNode }",
    "Reserves room for both states. When true, shows the alternate content and draws its CheckIcon.",
  ],
  ["aria-pressed", "boolean", "Set for a persistent toggle. Keep its accessible name stable."],
  ["loading", "boolean", "Shows progress, sets aria-busy and blocks another press."],
  ["focusableWhenDisabled", "boolean", "Keeps keyboard focus available during a pending action."],
  ["disabled", "boolean", "Prevents activation. Defaults to false."],
  ["onClick", "MouseEventHandler", "Runs on pointer or keyboard activation."],
  ["type", "button | submit | reset", "Defaults to button. Choose submit for form actions."],
  [
    "render",
    "ReactElement | function",
    "Base UI composition slot. Use nativeButton={false} for a link.",
  ],
];
const toggleProps: Prop[] = [
  ["checked", "boolean", "Current value when controlled."],
  ["defaultChecked", "boolean", "Initial value when uncontrolled. Defaults to false."],
  [
    "onCheckedChange",
    "(checked, details) => void",
    "Receives the next boolean value and event details.",
  ],
  ["disabled", "boolean", "Unavailable for interaction or form submission."],
  ["readOnly", "boolean", "Keeps the control focusable and prevents changes."],
  ["name", "string", "Key on the hidden form input."],
  ["required", "boolean", "Requires the checked state to submit a form."],
];

const guides: Record<Name, Guide> = {
  Container: {
    group: "Layout",
    description: "Center a page or section and limit its reading width.",
    anatomy: "A full-width div with a maximum width and equal padding on each side.",
    props: [
      ["size", "sm | md | lg", "Caps the width at 40, 64 or 84rem. Defaults to md."],
      content,
      ["className", "string", "Adds a class to the outer div."],
    ],
    usage:
      "Use a small container for prose and a larger one for tables. Share the same width across a page header and its content.",
    accessibility:
      "Place it inside a main or section element to describe the content. The container itself has no landmark role.",
    states:
      "Change the width above. Once the viewport is narrower than the chosen maximum, the column contracts with it.",
  },
  Stack: {
    group: "Layout",
    description: "Arrange related content vertically with a single gap.",
    anatomy: "A flex column with space between its direct children.",
    props: [gap, content, ["style", "CSSProperties", "Use alignItems to change how children stretch."]],
    usage:
      "Keep a label near its value with a small gap. Use a larger gap between separate decisions, such as the fields and submit button in a form.",
    accessibility:
      "Keep the source order meaningful. A stack has no list semantics, so use a list element for a series of records.",
    states:
      "Toggle compact spacing to compare xs and lg. Removing a child also removes its adjacent gap.",
  },
  Inline: {
    group: "Layout",
    description: "Keep short, related items on one line when space allows.",
    anatomy: "A wrapping flex row with vertically centered children and equal row and column gaps.",
    props: [gap, content, ["style", "CSSProperties", "Use justifyContent to distribute spare width."]],
    usage:
      "Group short actions, navigation links or pieces of metadata. Keep a field and its explanation together in a Stack.",
    accessibility: "Give each control its own name. Tab order follows source order across line breaks.",
    states:
      "Select several days, then narrow the window to check wrapping. Each button exposes its own pressed state.",
  },
  Divider: {
    group: "Layout",
    description: "Mark a change of subject with a thin horizontal line.",
    anatomy: "A full-width hr with a single separator border and no outer margins.",
    props: [
      ["aria-hidden", "boolean", "Set to true for a purely decorative line."],
      ["className", "string", "Adds a class to the hr."],
    ],
    usage:
      "Place the line between groups with different purposes. Let a Stack provide space above and below.",
    accessibility:
      "A native hr announces a separator. Hide decorative lines from assistive technology when a heading already signals the change.",
    states:
      "Hide the sessions to remove both the group and its divider. The separator itself is static.",
  },
  Text: {
    group: "Information",
    description: "Choose a reading size and level of emphasis independently.",
    anatomy: "A span, paragraph or small element with a type role and an ink color.",
    props: [
      ["as", "span | p | small", "Defaults to span. Use p for paragraphs."],
      ["size", "caption | label | body", "Defaults to body."],
      ["tone", "primary | secondary | muted", "Defaults to primary."],
      content,
    ],
    usage:
      "Use body for continuous reading, label for compact supporting text and caption for short metadata.",
    accessibility:
      "Choose the element for its meaning. For form labels use Label or Field so selecting the text can focus its control.",
    states:
      "The preview pairs a muted caption with body copy. Hide the author to see how the layout handles optional metadata.",
  },
  Heading: {
    group: "Information",
    description: "Give a page or section a clear name.",
    anatomy: "A native heading with separate controls for document level and visual size.",
    props: [
      ["level", "1 | 2 | 3 | 4 | 5 | 6", "Renders the corresponding heading. Defaults to 2."],
      ["size", "section | title | display", "Defaults to section. Display scales with the viewport."],
      content,
    ],
    usage:
      "Reserve title size for page names and display for a single focal message. Keep section names short and specific.",
    accessibility:
      "Use one main page heading and nest subsections in order. Changing size should leave heading navigation intact.",
    states: "Switch sizes above. The preview remains a level-three heading in both sizes.",
  },
  Metric: {
    group: "Information",
    description: "Pair one important value with the label that explains it.",
    anatomy: "A label above a larger value with tabular numerals.",
    props: [
      ["label", "ReactNode", "Required. Include the time period or unit when it matters."],
      ["value", "ReactNode", "Required. Format numbers and currencies before passing them in."],
      ["className", "string", "Adds a class to the outer div."],
    ],
    usage:
      "Keep comparable measures in a consistent order. Include a currency symbol for money and distinguish an unavailable value from zero.",
    accessibility:
      "The label precedes the value in reading order. For a live total, announce significant changes once rather than each intermediate digit.",
    states:
      "Hide the amount to replace the number with an explicit state. Use a Skeleton during the first load.",
  },
  ListRow: {
    group: "Information",
    description: "Line up a title, supporting detail and a trailing value.",
    anatomy: "An optional leading visual, flexible text column and optional trailing content.",
    props: [
      ["title", "ReactNode", "Required. The main identifier."],
      ["description", "ReactNode", "Second line, rendered inside a paragraph."],
      ["leading", "ReactNode", "Optional cover, icon or avatar."],
      ["trailing", "ReactNode", "Optional value or action."],
    ],
    usage:
      "Put the most useful scanning cue first. A duration, amount or single action fits at the end. Use a Table for multiple aligned columns.",
    accessibility:
      "Use list items around repeated rows. Place a Link in the title or a named button at the end for actions. The row is a div.",
    states:
      "Toggle the author to compare one and two lines. Long titles wrap within the central column.",
  },
  Status: {
    group: "Information",
    description: "Show a state in words with a small color cue.",
    anatomy: "A decorative dot followed by the visible status text.",
    props: [
      [
        "tone",
        "neutral | success | warning | error | information",
        "Controls the dot color. Defaults to neutral.",
      ],
      ["children", "ReactNode", "Short, explicit state such as Paid or Pending."],
    ],
    usage:
      "Use the same word and tone for the same state on every screen. Reserve error for something that needs attention.",
    accessibility:
      "Keep the state readable without color. For an important update, put the changing status in a polite live region.",
    states: "Mark the invoice as paid to change both the word and tone. Undo returns it to pending.",
  },
  Button: {
    group: "Actions",
    description: "Run a command and give immediate feedback.",
    anatomy: "A Base UI button with a text label, optional icons and a progress indicator.",
    props: [buttonVariant, ...buttonProps, content],
    usage:
      "Give the main task primary styling. Use secondary for a related action, ghost for lower priority and destructive for data removal. Start the label with a verb.",
    accessibility:
      "Tab to focus, then use Enter or Space. Keep the label while loading so the action keeps its accessible name. Provide a way to recover from destructive changes.",
    states:
      "Log 5 min keeps its width as the plus becomes a spinner, then a checkmark. The total updates when logging finishes. Undo reverses the change.",
  },
  IconButton: {
    group: "Actions",
    description: "Give a familiar action a compact, named control.",
    anatomy:
      "A square button with one centered Kubai glyph. The hit area is independent of the icon size.",
    props: [
      ["aria-label", "string", "Required. Name the action, such as Add book."],
      ["variant", buttonVariant[1], "Defaults to ghost."],
      ...buttonProps,
      ["children", "ReactNode", "One decorative icon."],
    ],
    usage:
      "Use for familiar commands in rows and toolbars. A brief checkmark can confirm a successful copy. Keep repeated actions still when a visible counter already shows the result.",
    accessibility:
      "Name the control and leave the icon decorative. A tooltip can add context. Keep the hit area generous on touch screens.",
    states:
      "Reset starts disabled. Add a book to enable it. Both controls support hover, keyboard focus, press and pending feedback.",
  },
  Link: {
    group: "Actions",
    description: "Take the reader to a real destination.",
    anatomy: "A native anchor with underlined text and an optional directional icon.",
    props: [
      ["href", "string", "Required. A URL, path or fragment identifier."],
      ["target", "string", "Defaults to the current browsing context."],
      ["rel", "string", "Relationship to the destination."],
      content,
    ],
    usage:
      "Use a link when the destination can be opened in another tab. Use Button to change data or open a dialog.",
    accessibility:
      "Describe the destination in the link text. Let the browser handle opening, copying, focus and keyboard navigation.",
    states:
      "Hover strengthens the underline. Tab shows the focus ring and Enter follows the link to the reading tracker.",
  },
  Field: {
    group: "Forms",
    description: "Keep one control, its label and validation feedback together.",
    anatomy: "A Base UI field root with a label, control, optional hint and error message.",
    props: [
      ["label", "ReactNode", "Required. Identifies the value to enter."],
      ["children", "ReactNode", "A field control such as TextInput."],
      ["hint", "ReactNode", "Persistent help, such as units or a format."],
      ["error", "ReactNode", "A message that marks the field invalid and triggers an alert."],
      ["invalid", "boolean", "Sets invalid state explicitly when no error is supplied."],
      ["disabled", "boolean", "Disables the associated control."],
    ],
    usage:
      "Place a short hint near the input when it prevents a mistake. On validation failure, explain how to correct the value.",
    accessibility:
      "Field connects the label and descriptions to its input. On failed submission, move focus to the first invalid field and preserve the entered value.",
    states:
      "Zero starts invalid. Enter a positive whole number to clear the error. The hint stays attached in both states.",
  },
  Label: {
    group: "Forms",
    description: "Identify a control with a visible, clickable name.",
    anatomy: "A native label that either wraps a control or points to its id.",
    props: [
      ["htmlFor", "string", "The matching control id. Optional when wrapping a control."],
      ["children", "ReactNode", "A readable name and optionally the associated control."],
      ["className", "string", "Adds a class to the label."],
    ],
    usage:
      "Use a standalone Label for a simple form row. Reach for Field to connect a hint or error as well.",
    accessibility:
      "Generate a unique id for each instance. Keep links and unrelated controls outside the label.",
    states: "Select Book title to focus the input. The label stays visible as the value changes.",
  },
  TextInput: {
    group: "Forms",
    description: "Collect a single line of editable text.",
    anatomy: "A Base UI input with a native input element, value and optional placeholder.",
    props: [
      ["type", "HTML input type", "Defaults to text. Choose email or search for those tasks."],
      ["value", "string | number", "Current value for a controlled input."],
      ["defaultValue", "string | number", "Initial value for an uncontrolled input."],
      ["onValueChange", "(value, details) => void", "Receives the edited string."],
      ["name", "string", "Form submission key."],
      ["placeholder", "string", "An optional example shown while empty."],
      ["disabled", "boolean", "Removes the input from form submission."],
      ["readOnly", "boolean", "Keeps the value available to focus and copy."],
    ],
    usage:
      "Use Field for context. Set inputMode and autoComplete when they make entry easier on a phone.",
    accessibility:
      "Keep a persistent label. A placeholder disappears when typing. Describe validation errors in text.",
    states:
      "Try a matching title, an unmatched query and an empty search. Use Field to display invalid feedback and disabled for unavailable input.",
  },
  Checkbox: {
    group: "Forms",
    description: "Choose an option independently of other options.",
    anatomy: "A Base UI checkbox, a check or mixed indicator and a hidden form input.",
    props: [
      ...toggleProps,
      ["indeterminate", "boolean", "Shows a mixed selection. Derive it from the child values."],
      ["value", "string", "Submitted value for a checked option."],
    ],
    usage:
      "Use checkboxes for several independent choices in a form. A parent checkbox can show mixed selection when only some children are checked.",
    accessibility:
      "Wrap each option in a Label and use a fieldset with a legend for a related group. Use Space to change a focused checkbox.",
    states:
      "Toggle reading history or session notes to change the mixed parent. A dash means some items are checked. Cover images remain unavailable.",
  },
  Select: {
    group: "Forms",
    description: "Choose one value from a short, known set.",
    anatomy:
      "A trigger with the selected label and chevron opens a list of choices. A check identifies the current value.",
    props: [
      [
        "options",
        "{ label, value, disabled? }[]",
        "Required. Supply a unique string value and a visible label for each choice.",
      ],
      ["value", "string", "Selected value for controlled use."],
      ["defaultValue", "string", "Initial selection for uncontrolled use."],
      ["onValueChange", "(value: string) => void", "Receives the chosen value."],
      ["placeholder", "string", "Defaults to Select… before the first choice."],
      ["icon", "ReactNode", "Optional leading visual."],
      ["name", "string", "Form submission key."],
      ["disabled / required", "boolean", "Set either flag on the control."],
      ["aria-label / aria-labelledby", "string", "Provide a direct name or reference visible text."],
    ],
    usage:
      "Use concise, distinct labels. Keep defaults meaningful and show a placeholder when the choice needs an explicit decision.",
    accessibility:
      "Name the trigger. Open with Enter or Space, navigate with arrows or type a label. Escape dismisses the list without committing a new value.",
    states:
      "Choose a goal to update the weekly total. The menu shows the selected item, keyboard highlight and an unavailable option.",
  },
  Switch: {
    group: "Forms",
    description: "Turn a setting on or off immediately.",
    anatomy: "A Base UI switch with a movable thumb and a hidden input.",
    props: toggleProps,
    usage:
      "Label the setting itself, such as Reading reminders. Apply the change as soon as the switch moves.",
    accessibility:
      "Keep the same accessible name in both states. Space toggles the focused switch. The thumb position and checked state communicate the result.",
    states:
      "Turn on reminders to enable the weekend setting. The thumb changes position without a transition when reduced motion is enabled.",
  },
  Dialog: {
    group: "Overlays",
    description: "Focus attention on a short task before returning to the page.",
    anatomy:
      "A trigger, modal backdrop and elevated panel with a title, close button, optional description and task content.",
    props: [
      ["trigger", "ReactElement", "A focusable opener. Optional for externally controlled dialogs."],
      ["title", "ReactNode", "Required. Names the task."],
      ["description", "ReactNode", "Short context for the decision."],
      ["children", "ReactNode", "Required. The task and its actions."],
      ["open", "boolean", "Visibility in controlled mode."],
      ["defaultOpen", "boolean", "Initial visibility in uncontrolled mode. Defaults to false."],
      ["onOpenChange", "(open: boolean) => void", "Handles open and close requests."],
      [
        "initialFocus / finalFocus",
        "Base UI focus target",
        "Customize entry and return focus, for example with a ref.",
      ],
    ],
    usage:
      "Use one dialog for one decision. Give the primary action a specific name. Keep longer workflows on a page.",
    accessibility:
      "Tab and Shift+Tab stay in the open dialog. Escape closes it and returns focus to the trigger. Choose a final focus target if the opener will disappear.",
    states:
      "Rename the list, save a change or dismiss the editor. Clearing the name disables Save name.",
  },
  Menu: {
    group: "Overlays",
    description: "Offer a small set of commands for the current item.",
    anatomy: "A button opens a positioned popup containing labeled actions.",
    props: [
      ["trigger", "ReactElement", "Required. A Button or named IconButton."],
      [
        "items",
        "{ label, onClick, disabled? }[]",
        "Required. Use a unique label and a callback for each command.",
      ],
    ],
    usage:
      "Group lower-priority actions that share a target. Keep the most common action visible. A Select is better for choosing a persistent value.",
    accessibility:
      "Give the trigger a clear name. Use arrow keys to move between items, Enter to activate and Escape to return to the trigger.",
    states:
      "Open the menu to archive or restore this book. The unavailable action stays disabled. Hover and keyboard navigation highlight an item.",
  },
  Tooltip: {
    group: "Overlays",
    description: "Add a brief explanation to a focusable control.",
    anatomy: "A single trigger element and a small text popup positioned near it.",
    props: [
      ["content", "string", "Required. A short description."],
      ["children", "ReactElement", "Required. One focusable trigger that accepts a ref."],
    ],
    usage:
      "Use a tooltip to clarify an icon or shortcut. Put required instructions directly on the page where touch users can read them.",
    accessibility:
      "Give the trigger its own accessible name. Keep the tooltip free of links and buttons. Escape dismisses it without moving focus.",
    states: "Hover over the plus button or focus it with Tab. Activating the button adds five minutes.",
  },
  Table: {
    group: "Data",
    description: "Align records in columns so values can be compared.",
    anatomy:
      "Table wraps a TableHeader and TableBody. Each TableRow holds TableHead or TableCell elements.",
    props: [
      ["Table", "table props", "Add an accessible name or a native caption."],
      ["TableHeader", "thead props", "Holds column heading rows."],
      ["TableBody", "tbody props", "Holds the data rows."],
      ["TableRow", "tr props", "Use a stable key when rendering records."],
      ["TableHead", "th props", "Defaults to scope=col. Set scope=row for a row heading."],
      ["TableCell", "td props", "Supports colSpan and rowSpan for grouped content."],
    ],
    usage:
      "Keep labels left aligned and amounts right aligned. Sort the original values before formatting them. Use a short list on narrow screens when only a few fields matter.",
    accessibility:
      "Use real column headers. Put the sorting button inside its header and aria-sort on the sorted header cell. Keep actions reachable by keyboard.",
    states:
      "Press Paid to reverse the order. Use a Skeleton during loading and a resettable EmptyState when filters leave no rows.",
  },
  EmptyState: {
    group: "Data",
    description: "Explain an empty view and offer a useful next step.",
    anatomy: "An optional icon, a heading, a short explanation and an optional action.",
    props: [
      ["title", "ReactNode", "Required. Name what is missing."],
      ["icon", "ReactNode", "An optional decorative visual, such as a layered book."],
      ["description", "ReactNode", "Optional context or recovery instructions."],
      ["children", "ReactNode", "A relevant action, when one exists."],
    ],
    usage:
      "Offer creation when a collection is new and a filter reset when a search has no matches. Show service failures separately.",
    accessibility:
      "Keep the message clear without the icon. Announce changed results politely and move focus thoughtfully if the activating control disappears.",
    states: "Add a sample book to populate the view. Remove it to return to the first-use state.",
  },
  Skeleton: {
    group: "Data",
    description: "Reserve space while the first meaningful content loads.",
    anatomy: "A quiet, rounded span with an adjustable width and height.",
    props: [
      ["width", "CSSProperties['width']", "Defaults to 100%. Use the expected content width."],
      ["height", "CSSProperties['height']", "Defaults to 1em."],
      ["style", "CSSProperties", "Inline styles override width and height."],
    ],
    usage:
      "Match the shape of the expected content. Keep existing values visible during a refresh when possible.",
    accessibility:
      "Skeleton is hidden from assistive technology. Set aria-busy on the region while waiting and clear it when the content arrives.",
    states:
      "Switch between the loading and resolved layouts to check for movement. The placeholder stays still.",
  },
  Pagination: {
    group: "Data",
    description: "Move through a collection one page at a time.",
    anatomy: "A navigation landmark with a result range and named previous and next controls.",
    props: [
      ["page", "number", "Required. Current page, starting at 1."],
      ["pageSize", "number", "Required. Number of records per page."],
      ["total", "number", "Required. Count after any active filters."],
      [
        "onPageChange",
        "(page: number) => void",
        "Required. Update the page and displayed slice together.",
      ],
      ["noun", "string", "Plural label for the results. Defaults to items."],
    ],
    usage:
      "Sort and filter the full collection before slicing it. Return to the first page after changing filters.",
    accessibility:
      "The range announces updates politely. Both icon buttons have accessible names. Keep the controls near the records they affect.",
    states:
      "Previous is disabled on page one. Advance twice to see a partial last page and disabled Next. With zero results, both controls are disabled.",
  },
};

export const components: Record<string, Entry> = Object.fromEntries(
  Object.entries(previews).map(([exported, Preview]) => {
    const name = exported.replace(/Example$/, "") as Name;
    return [name, { ...guides[name], Preview }];
  }),
);
