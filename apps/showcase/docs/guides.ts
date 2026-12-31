type Prop = [name: string, type: string, detail: string];
export type Guide = {
  group: string;
  description: string;
  anatomy: string;
  props: Prop[];
  usage: string;
  accessibility: string;
  states: string;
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
  [
    "size",
    "sm | md | lg",
    "Defaults to md. Each size uses its matching corner radius. Compact density adjusts medium height.",
  ],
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

export const coreGuides = {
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
  Card: {
    group: "Layout",
    description: "Group one subject, its details and the actions that belong to it.",
    anatomy:
      "CardHeader holds CardTitle, CardDescription and an optional CardAction. Use CardContent for the body and CardFooter for actions. Each part renders a div and accepts native props.",
    props: [
      ["size", "default | sm", "Use sm on Card for tighter spacing. Control density stays independent."],
      content,
      ["className", "string", "Adds a class to the part that receives it."],
      ["ref", "Ref<HTMLDivElement>", "Points to the div for that part."],
    ],
    usage:
      "Use one outline around a featured task or project summary. Keep the task list outside so people can compare rows. Omit any parts you don’t need.",
    accessibility:
      "Place a heading at the appropriate level inside CardTitle. Give each action its own link or button. Leave the card itself out of the tab order.",
    states:
      "Complete the task to update the count, then press the same button to reopen it. Switch to Minimal to see a small card with just a header.",
  },
  Collapsible: {
    group: "Layout",
    description: "Show or hide a section without leaving the page.",
    anatomy:
      "A button controls a panel directly below it. CollapsibleIndicator adds a chevron that turns as the panel opens.",
    props: [
      ["trigger", "ReactElement", "Required. Pass a Button with a stable name."],
      content,
      [
        "open / defaultOpen",
        "boolean",
        "Control the panel or choose its initial state. Defaults to closed.",
      ],
      ["onOpenChange", "(open, details) => void", "Receives the requested state."],
      ["disabled", "boolean", "Prevents toggling the panel."],
      ["keepMounted", "boolean", "Preserve local state inside a closed panel. Defaults to false."],
      ["className / ref", "string / Ref<HTMLDivElement>", "Apply to the outer container."],
      [
        "CollapsibleIndicator",
        "Optional child",
        "Place inside the trigger. Accepts className and a ref.",
      ],
    ],
    usage:
      "Group secondary details or related navigation links. Relay controls the Reports panel from the workspace so it remembers each person’s preference.",
    accessibility:
      "Enter and Space toggle the panel. The trigger announces its expanded state. Closed content stays out of the tab order, including during the exit animation.",
    states: "Close Project team, then reopen it with the keyboard. Focus stays on the trigger.",
  },
  Accordion: {
    group: "Layout",
    description: "Let people open related sections while keeping every heading in view.",
    anatomy:
      "Each AccordionItem pairs an AccordionTrigger inside a heading with an AccordionPanel named by that trigger.",
    props: [
      ["AccordionItem.value", "string", "Required. Give each section a stable, unique name."],
      [
        "value / defaultValue",
        "string[]",
        "Control open sections or choose initial ones. An empty array closes all sections.",
      ],
      ["onValueChange", "(values, details) => void", "Receives the next array of open values."],
      ["multiple", "boolean", "Allow more than one open section. Defaults to false."],
      ["disabled", "boolean", "Prevent changes to the whole group or an individual item."],
      [
        "AccordionTrigger.headingLevel",
        "1 | 2 | 3 | 4 | 5 | 6",
        "Match the surrounding outline. Defaults to 3.",
      ],
      ["AccordionTrigger.render", "ReactElement | function", "Compose the trigger with another button."],
      [
        "keepMounted",
        "boolean",
        "Keep drafts in closed panels. Set on the group or on individual panels.",
      ],
      [
        "hiddenUntilFound",
        "boolean",
        "Keep closed panels available to browser find where supported. Overrides keepMounted.",
      ],
      ["className / ref", "string / Ref", "Apply to each part. The trigger ref points to its button."],
    ],
    usage:
      "Group related questions or settings. Use multiple when readers need to compare answers. For one optional detail, use Collapsible.",
    accessibility:
      "Tab moves through triggers and open controls. Enter or Space toggles the focused section. Put links and fields inside the panel so the trigger has a single action.",
    states:
      "Edit the book title, open Reading notes and return to Book details. The field keeps your changes until you reset the preview.",
  },
  Avatar: {
    group: "Information",
    description: "Identify a person by their photo or initials.",
    anatomy: "A circular image with a fallback that occupies the same space while the photo loads.",
    props: [
      ["name", "string", "Required. Supplies the accessible name and the initials."],
      ["src", "string", "Optional image URL. Photos are cropped to fill the circle."],
      ["fallback", "ReactNode", "Replace the automatic initials with a short label or icon."],
      ["size", "sm | md | lg", "36, 44 or 52 logical units. Defaults to md."],
      ["className / ref", "string / Ref<HTMLSpanElement>", "Apply to the outer span."],
    ],
    usage:
      "Use a small avatar beside a team member and a larger one for an account. For an unassigned task, supply a group icon as the fallback.",
    accessibility:
      "The avatar has an image role and uses the person’s name. Set aria-hidden on it when the same name is already present beside it. Put account actions on a named button.",
    states:
      "Edit the name to see the initials change. Clearing it shows a question mark. A missing or failed photo uses the same fallback.",
  },
  Progress: {
    group: "Information",
    description: "Show how much of a goal is complete.",
    anatomy:
      "A named progress bar contains a continuous track, a row of steps or your own visual. Folio uses a ribbon to mark reading time.",
    props: [
      [
        "value",
        "number | null",
        "Required. Clamped between zero and max. Use null for unknown progress.",
      ],
      ["max", "number", "Positive total. Defaults to 100."],
      [
        "variant",
        "continuous | segmented",
        "Defaults to continuous. Segmented draws one step per unit for whole totals up to 16.",
      ],
      [
        "aria-label / aria-labelledby",
        "string",
        "Name the goal with a label or a reference to visible text.",
      ],
      ["aria-valuetext", "string", "Describe the value in context, such as 24 of 30 minutes."],
      ["children", "ReactNode", "Optional custom artwork replaces the built-in track."],
      ["className / ref", "string / Ref<HTMLDivElement>", "Apply to the progress bar."],
    ],
    usage:
      "Use steps for a short task list. Larger or fractional totals use a continuous bar. Show an empty state when there is no work to do.",
    accessibility:
      "Pair the bar with a visible count. Keep labels and controls outside the bar. Unknown progress uses a striped track and omits the numeric value.",
    states:
      "Complete or reopen a task. Turn off Show steps to see the same value on a continuous track.",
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
  Kbd: {
    group: "Information",
    description: "Show the keys that activate an action.",
    anatomy: "Kbd renders a native kbd element. KbdGroup nests individual keys inside another kbd.",
    props: [
      content,
      ["KbdGroup", "Optional wrapper", "Group the keys for a single keyboard shortcut."],
      ["className", "string", "Adds a class to either element."],
      ["ref", "Ref<HTMLElement>", "Points to the native kbd element."],
    ],
    usage:
      "Place a shortcut next to its action. Handle the keys on the relevant field or control so they stay local to the task.",
    accessibility:
      "Keep a visible button for touch and pointer users. Set aria-keyshortcuts on the action, describe any symbols in words and leave key labels out of the tab order.",
    states:
      "Edit the note and press Control or Command with Enter to count its words. Enter alone starts a new line. The key labels stay still.",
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
  ActionBar: {
    group: "Data",
    description: "Keep actions for selected records within reach.",
    anatomy: "A sticky group with a live count, actions and a clear button.",
    props: [
      ["count", "number", "Number of selected records. Zero hides the group."],
      ["onClear", "() => void", "Clear selection and return focus to a useful control."],
      ["clearLabel", "string", "Accessible name for the clear button. Defaults to Clear selection."],
      content,
    ],
    usage:
      "Place the bar after the records in their scrolling region. Scope selection to visible IDs and keep batch changes reversible.",
    accessibility:
      "Label each checkbox. Use a mixed state for a partial selection and keep Escape available to clear selection after nested menus close.",
    states: "Select one or both records. Preview the total or clear the selection to hide the bar.",
  },
  Table: {
    group: "Data",
    description: "Align records in columns so values can be compared.",
    anatomy:
      "Table wraps a TableHeader and TableBody. Each TableRow holds TableHead or TableCell elements.",
    props: [
      ["Table.stickyHeader", "boolean", "Pin heading cells to the top of the scrolling area."],
      ["TableRow.selected", "boolean", "Tint selected rows. Use a checkbox to expose selection."],
      ["TableHead.align", "start | center | end", "Align the heading with its column."],
      ["TableSortHead.align", "start | center | end", "Align the label and sort control."],
      ["TableCell.align", "start | center | end", "Use end for numeric data."],
      ["Table", "table props", "Add an accessible name or a native caption."],
      [
        "TableContainer",
        "section props + aria-label",
        "Pass aria-label to name the scrollable region. It joins the tab order on overflow.",
      ],
      [
        "TableSortHead",
        "TableSortHeadProps",
        "Use ascending or descending on the active column. Supply a text label and onSort callback for each sortable heading.",
      ],
      ["TableSortHead.direction", "ascending | descending", "Leave unset on inactive columns."],
      ["TableSortHead.onSort", "() => void", "Apply the next sort before paginating the records."],
      ["TableHeader", "thead props", "Holds column heading rows."],
      ["TableBody", "tbody props", "Holds the data rows."],
      ["TableRow", "tr props", "Use a stable key when rendering records."],
      ["TableHead", "th props", "Defaults to scope=col. Set scope=row for a row heading."],
      ["TableCell", "td props", "Supports colSpan and rowSpan for grouped content."],
    ],
    usage:
      "Keep labels left aligned and amounts right aligned. Sort the original values before formatting them. Stack details on narrow screens and move sorting above the rows. Keep the same sort state and hide duplicate controls.",
    accessibility:
      "Use real column headers. Put the sorting button inside its header and aria-sort on the sorted header cell. Keep actions reachable by keyboard.",
    states:
      "Press Customer to sort by name or Paid to sort by amount. Paired chevrons mark other sortable columns. TableContainer shows soft edges when more columns are available on either side. Use a Skeleton during loading and a resettable EmptyState when filters leave no rows.",
  },
  EmptyState: {
    group: "Data",
    description: "Explain an empty view and offer a useful next step.",
    anatomy: "An optional icon, a heading, a short explanation and an optional action.",
    props: [
      [
        "state",
        "first-use | filtered | loading | unavailable",
        "Loading reserves space. Filtered results use polite status and unavailable data uses an alert. Supply the appropriate recovery action.",
      ],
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
      ["shape", "text | circle | block", "Match a line, portrait or larger region."],
      ["width", "CSSProperties['width']", "Defaults to 100%. Use the expected content width."],
      ["height", "CSSProperties['height']", "Defaults to 1em."],
      ["style", "CSSProperties", "Inline styles override width and height."],
    ],
    usage:
      "Match the shape of the expected content. Keep existing values visible during a refresh when possible.",
    accessibility:
      "Skeleton is hidden from assistive technology. Set aria-busy on the region while waiting and clear it when the content arrives.",
    states:
      "Replay the loading preview or show the content immediately. A soft pulse stops for reduced motion and forced colors.",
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
} satisfies Record<string, Guide>;
