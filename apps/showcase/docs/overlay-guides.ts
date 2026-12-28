import type { Guide } from "./guides";

const toneProp: Guide["props"][number] = [
  "tone",
  "neutral | success | warning | error | information",
  "Defaults to neutral. Other tones add a decorative Kubai icon. Describe the outcome in words.",
];

const openProps: Guide["props"] = [
  ["trigger", "ReactElement", "A focusable opener. Optional when opened from state."],
  ["open / defaultOpen", "boolean", "Use open with onOpenChange or defaultOpen for the initial state."],
  ["onOpenChange", "(open: boolean) => void", "Handles open and close requests."],
  ["size", "sm | md | lg", "Caps the width at 22, 26 or 36rem. Defaults to md."],
  ["className", "string", "Extra class on the scrollable panel."],
];
const panelProps: Guide["props"] = [
  ["title", "ReactNode", "Required. Names the task."],
  ["description", "ReactNode", "Optional short explanation."],
  ["children", "ReactNode", "The content of the panel."],
  [
    "footer",
    "ReactNode",
    'An optional row of actions. Use DialogClose with variant="ghost" for Cancel.',
  ],
  [
    "DialogClose",
    "Button props",
    "Closes the surrounding panel. Defaults to a secondary button and never submits a form.",
  ],
  [
    "initialFocus / finalFocus",
    "Base UI focus target",
    "Customize entry and return focus with a ref or callback.",
  ],
  ...openProps,
];

export const overlayGuides = {
  Dialog: {
    group: "Overlays",
    description: "Focus attention on a short task before returning to the page.",
    anatomy:
      "A trigger, a dimmed backdrop and a panel with a title, close button, task content and optional footer.",
    props: panelProps,
    usage:
      "Use one dialog for one decision. A footer can submit a form by referencing its id. Keep the contents in place through dismissal and reset drafts on the next open.",
    accessibility:
      "Tab and Shift+Tab stay inside the panel. Escape dismisses it and returns focus to the opener. Choose a final focus target if the opener will disappear.",
    states:
      "Edit the list name. Save with Enter or discard your changes with Cancel. An empty name disables Save name.",
  },
  AlertDialog: {
    group: "Overlays",
    description: "Ask for confirmation before committing a consequential change.",
    anatomy: "A modal question, the consequence, a safe way back and a single confirmation action.",
    props: [
      ["title", "ReactNode", "Required. Ask a specific question."],
      ["description", "ReactNode", "Required. Explain what changes and what remains."],
      ["confirmLabel", "string", "Required. Name the action with a verb."],
      [
        "onConfirm",
        "() => void",
        "Required. Runs on confirmation. The panel requests dismissal immediately.",
      ],
      ["cancelLabel", "string", "Defaults to Cancel."],
      ["destructive", "boolean", "Use destructive styling for a loss of data or settings."],
      ["finalFocus", "Base UI focus target", "Choose where focus returns after dismissal."],
      ...openProps,
    ],
    usage:
      "For an easily reversible action, offer Undo in a Notice. Use a regular Dialog for a multi-step form or a request with its own pending and error states.",
    accessibility:
      "Cancel receives initial focus. Escape cancels, and pressing outside cannot confirm or dismiss the alert.",
    states:
      "Add five minutes, then try resetting your goal. Cancel keeps the current value. Confirming restores the default.",
  },
  Drawer: {
    group: "Overlays",
    description: "Open navigation or a related task at the edge of the screen.",
    anatomy:
      "A side panel shares the dialog backdrop, header and optional footer. Long content scrolls inside the drawer.",
    props: [
      ["side", "left | right", "Select the screen edge and swipe direction. Defaults to right."],
      ...panelProps,
    ],
    usage:
      "Use a drawer for navigation and contextual details. Keep the route and scroll position intact on dismissal. Footer actions sit at the bottom and follow long content when scrolling.",
    accessibility:
      "Focus stays inside until dismissal. Always provide a visible close control. Escape and Close remain available without a swipe.",
    states:
      "Open your library. Try swiping toward the right edge on a touch screen or choose Done to return.",
  },
  Popover: {
    group: "Overlays",
    description: "Open a small panel beside a control while keeping the page available.",
    anatomy:
      "A trigger anchors a panel with a title, a close button and space for related controls. It adjusts to the available viewport.",
    props: [
      ["trigger", "ReactElement", "Required. Pass a Button or a named IconButton."],
      ["title", "ReactNode", "Required. Names the panel."],
      ["description", "ReactNode", "Optional context below the title."],
      ["children", "ReactNode", "Panel content, including any actions."],
      [
        "open / defaultOpen",
        "boolean",
        "Control visibility or set the initial state. Defaults to closed.",
      ],
      ["onOpenChange", "(open, details) => void", "Receives open and close requests."],
      [
        "side",
        "top | bottom | left | right | inline-start | inline-end",
        "Preferred side. Defaults to bottom.",
      ],
      ["align", "start | center | end", "Alignment along the trigger. Defaults to center."],
      ["sideOffset", "number | function", "Distance from the trigger in CSS pixels. Defaults to 8."],
      ["initialFocus / finalFocus", "Base UI focus target", "Choose where focus starts and returns."],
      ["className / ref", "string / Ref<HTMLDivElement>", "Apply to the scrollable panel."],
      [
        "PopoverClose",
        "Button props",
        "Closes the panel without submitting a form. Defaults to secondary.",
      ],
    ],
    usage:
      "Use for quick filters, appearance settings or a short report. Choose Menu for a list of commands and Dialog when the user needs to finish a task before continuing.",
    accessibility:
      "Tab can leave the panel. Escape and Close return focus to the trigger. Pressing another control outside dismisses the panel and lets that control respond.",
    states:
      "Open Filters and include completed tasks. The count updates immediately. Choose Done or press Escape to return.",
  },
  Menu: {
    group: "Overlays",
    description: "Offer a small set of commands for the current item.",
    anatomy:
      "A trigger opens a positioned list of commands and links. Labels introduce groups and separators divide them.",
    props: [
      ["trigger", "ReactElement", "Required. A Button or a named IconButton."],
      [
        "items",
        "readonly MenuItem[]",
        "Required. Use a unique label for each command, link and section.",
      ],
      [
        "Command",
        "{ label, onClick, disabled?, icon?, destructive? }",
        "Use a callback to act on the current item. Icons are decorative.",
      ],
      [
        "Link",
        "{ label, href, icon?, destructive? }",
        "Use an href for navigation so native link behaviors remain available.",
      ],
      [
        "Section",
        "{ type: 'label', label } | { type: 'separator' }",
        "A label names the following items up to the next label or separator.",
      ],
      ["align", "start | center | end", "Alignment on the trigger. Defaults to end."],
      [
        "side",
        "top | bottom | left | right | inline-start | inline-end",
        "Preferred side. Defaults to bottom and can change to fit available space.",
      ],
      ["sideOffset", "number", "Gap in pixels. Defaults to 6."],
    ],
    usage:
      "Group actions by purpose. Keep the most common action visible. Use a Select for a persistent choice.",
    accessibility:
      "Give the trigger a clear name. Arrow keys move through commands, Enter activates and Escape returns to the trigger. Use explicit words for destructive actions.",
    states:
      "Open Book actions, archive the book, then restore it. Open reader is a link. The unavailable command stays disabled.",
  },
  Tooltip: {
    group: "Overlays",
    description: "Add a brief explanation to a focusable control.",
    anatomy:
      "One trigger and a short text popup. A TooltipProvider can share timing across adjacent triggers.",
    props: [
      ["content", "string", "Required. A short description."],
      ["children", "ReactElement", "Required. One focusable trigger that accepts a ref."],
      [
        "side",
        "top | bottom | left | right | inline-start | inline-end",
        "Preferred side. Defaults to top and can change to fit available space.",
      ],
      ["sideOffset", "number", "Gap in pixels. Defaults to 6."],
      [
        "TooltipProvider",
        "children, delay?, closeDelay?, timeout?",
        "Wrap neighboring tools once. A single Tooltip works independently.",
      ],
      [
        "delay / closeDelay",
        "number",
        "Milliseconds before opening on hover or closing after leaving the trigger.",
      ],
      ["timeout", "number", "How long the next tooltip can open immediately. Defaults to 400 ms."],
    ],
    usage:
      "Group related controls under one provider. Keep essential instructions visible for touch users.",
    accessibility:
      "Name the trigger separately. Avoid interactive content in the tooltip. Escape dismisses the description without moving focus.",
    states:
      "Pause over the plus, then move directly to Reset. The second hint opens immediately. Tab through both buttons to see their descriptions.",
  },
  Notice: {
    group: "Information",
    description: "Keep the outcome of an action and its recovery option in context.",
    anatomy: "A persistent status region with a message, optional action and optional dismiss button.",
    props: [
      ["message", "ReactNode", "Required. Use null when idle to keep the announcement region mounted."],
      toneProp,
      ["role", "status | alert", "Defaults to status. Reserve alert for urgent interruptions."],
      ["action", "ReactNode", "A related button or link, such as Undo or View invoice."],
      ["onDismiss", "() => void", "Shows a dismiss button. Clear the message from the callback."],
      ["dismissLabel", "string", "Name of the dismiss button. Defaults to Dismiss."],
      ["className", "string", "Extra class on the visible message row."],
    ],
    usage:
      "Place the notice near the affected content. Neutral, information and success use a plain surface. Warning and error add a tint and matching border. Describe the outcome in words so it is clear without color.",
    accessibility:
      "Tone and announcement priority are independent. Updates are polite by default, including errors. Move focus to a stable target if the focused action disappears.",
    states: "Log time, then undo the latest entry or dismiss the notice. Dismiss keeps the added time.",
  },
  Toast: {
    group: "Overlays",
    description: "Confirm a background update briefly without moving focus.",
    anatomy:
      "ToastProvider shows the newest message at the bottom of the stack, in front of earlier messages. Call useToast() to add, update or close a message.",
    props: [
      [
        "countdown",
        "boolean",
        "Show remaining time on actionable toasts. Pauses on hover and focus. Hidden for reduced motion and persistent messages.",
      ],
      [
        "ToastProvider",
        "children, timeout?, limit?, countdown?",
        "Wrap the part of the app that sends notifications. Pass children or a function that receives the same controls as useToast().",
      ],
      [
        "timeout",
        "number",
        "Milliseconds before automatic dismissal. Defaults to 5000. Use 0 for manual dismissal.",
      ],
      ["limit", "number", "Maximum visible notifications. Defaults to 3."],
      [
        "useToast().add",
        "({ title, description?, tone?, id?, timeout?, actionProps? }) => string",
        "Returns the message ID. Reuse it to restart the timer and replace the message in place. Omitting tone resets it to neutral.",
      ],
      toneProp,
      [
        "useToast().update",
        '(id: string, partialOptions: Partial<Omit<ToastOptions, "id">>) => void',
        "Change only the supplied fields. The timer keeps its remaining time unless you pass timeout. Set actionProps to undefined to remove the shortcut.",
      ],
      [
        "actionProps",
        'React.ComponentPropsWithoutRef<"button">',
        "Provide children and onClick for an optional shortcut. Call close(id) to dismiss the message when the action runs.",
      ],
      [
        "useToast().close",
        "(id?: string) => void",
        "Dismiss one message by id or all messages when omitted.",
      ],
    ],
    usage:
      "Use a Toast for a brief confirmation. Keep important actions like Undo available elsewhere after dismissal. Use a Notice when a response is required.",
    accessibility:
      "Messages are announced politely. Hover over the stack or press F6 to focus it. The stack expands and timers pause while the pointer or keyboard focus stays inside. Use the dismiss button or press Escape inside a notification to close it.",
    states:
      "Choose Preview notification, then Preview failed sync to change the tone and remove Details. Try Preview stack to see three outcomes together.",
  },
} satisfies Record<string, Guide>;
