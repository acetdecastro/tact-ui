import type { Guide } from "./guides";

const inputProps: Guide["props"] = [
  ["name", "string", "Form submission key."],
  ["placeholder", "string", "Example text shown while empty."],
  [
    "disabled / required",
    "boolean",
    "Exclude an unavailable control from submission or require a value.",
  ],
  ["readOnly", "boolean", "Keep the value available to focus and copy."],
];
const textProps: Guide["props"] = [
  ["value / defaultValue", "string", "Controlled text or an initial value for uncontrolled use."],
  ["onValueChange", "(value, details) => void", "Receives the edited string and event details."],
  ["maxLength", "number", "Limit the length of typed text."],
  ...inputProps,
];
const selectedProps: Guide["props"] = [
  ["value / defaultValue", "string", "Controlled selection or an initial selection."],
  ["onValueChange", "(value: string) => void", "Receives the chosen value."],
  [
    "aria-label / aria-labelledby",
    "string",
    "Name the control directly or reference its visible label.",
  ],
];
const size: Guide["props"][number] = [
  "size",
  "sm | md | lg",
  "Defaults to md. Compact density reduces the medium control height.",
];
const suggestions: Guide["props"][number] = [
  "items",
  "readonly string[]",
  "Required. Supply distinct strings in display order.",
];

const dates: Guide["props"] = [
  ["value / defaultValue", "string", "A controlled or initial calendar date in YYYY-MM-DD format."],
  ["min / max", "string", "Inclusive first and last available dates."],
  ["today", "string", "Override the current local day for a fixed reference date."],
];

export const formGuides = {
  DateField: {
    group: "Forms",
    description: "Type a date or choose a day from an anchored calendar.",
    anatomy: "A native date input, a calendar button and a non-modal Popover.",
    props: [
      [
        "presets",
        "{ label, days }[]",
        "Quick dates as calendar-day offsets from today. Bounds hide invalid choices.",
      ],
      ...dates,
      ...inputProps.filter(([name]) => name !== "placeholder"),
      [
        "onValueChange",
        "(value, details) => void",
        "Receives a date string or an empty string when cleared.",
      ],
      ["calendarLabel", "string", "Names the button and popover. Defaults to Choose date."],
    ],
    usage:
      "Wrap the input in Field. Ledger requires a date on or after issue. Relay lets you clear a deadline.",
    accessibility:
      "Keyboard users can edit the input directly. Escape closes the calendar and returns to its button.",
    states: "Choose a deadline, then reopen the calendar and clear it.",
  },
  Calendar: {
    group: "Forms",
    description: "Pick a single day with the whole month in view.",
    anatomy: "Month navigation, weekday headings and a keyboard-accessible grid of days.",
    props: [
      ...dates,
      ["onValueChange", "(value: string) => void", "Receives the selected date."],
      ["aria-label", "string", "Names this calendar. Defaults to Calendar."],
      ["disabled", "boolean", "Prevent navigation and selection."],
    ],
    usage: "Use Calendar for inline selection. Use DateField for a form input with a calendar button.",
    accessibility:
      "Move by day or week with the arrow keys. Page Up and Page Down change months. Enter selects the focused date.",
    states: "Go back to January. Dates before the invoice issue date are unavailable.",
  },
  TextInput: {
    group: "Forms",
    description: "Collect one line of text, with optional icons and actions.",
    anatomy:
      "A native input backed by Base UI. The className and ref stay on the input even with adornments.",
    props: [
      ["type", "HTML input type", "Defaults to text. Choose email or search when appropriate."],
      ["leading / trailing", "ReactNode", "Place a visual, unit or named action alongside the text."],
      [
        "clearable",
        "boolean",
        "Show Clear for nonempty, editable text, search, URL, telephone and password inputs.",
      ],
      ["clearLabel", "string", "Accessible name for the clear button. Defaults to Clear input."],
      ...textProps,
    ],
    usage:
      "Use Field for context. A search icon signals filtering. Keep units visible when the input is full.",
    accessibility:
      "Provide a persistent label. The clear action returns focus to the input and sends its new value through the usual change handlers.",
    states: "Search for a book, try a title with no matches, then clear the query to restore the list.",
  },
  Textarea: {
    group: "Forms",
    description: "Collect notes and other multiline text.",
    anatomy: "A native textarea with vertical resizing, Field feedback and a themed scrollbar.",
    props: [["rows", "number", "Number of visible lines. Defaults to four."], ...textProps],
    usage:
      "Start with enough space for the expected response. Show the remaining count when text has a strict limit.",
    accessibility:
      "Keep the label outside the writing area. Enter inserts a new line. Tab moves to the next control.",
    states: "Type or paste a reading note. The counter updates until the field reaches 160 characters.",
  },
  NumberField: {
    group: "Forms",
    description: "Adjust a quantity by typing or stepping through values.",
    anatomy:
      "A labeled numeric editor with decrement and increment controls. A separate input submits the number without display formatting.",
    props: [
      [
        "value / defaultValue",
        "number | null",
        "Controlled quantity or an initial value. Null represents an empty field.",
      ],
      ["onValueChange", "(number | null, details) => void", "Receives edits and step changes."],
      [
        "onValueCommitted",
        "(number | null, details) => void",
        "Receives the quantity after editing finishes.",
      ],
      ["min / max", "number", "Lower and upper bounds for the step controls."],
      [
        "step / smallStep / largeStep",
        "number",
        "Set the standard, fine and coarse increments. The standard step also accepts any.",
      ],
      ["allowOutOfRange", "boolean", "Allow typed values outside the bounds for custom validation."],
      [
        "snapOnStep",
        "boolean",
        "Align step actions with multiples of the step starting at the minimum.",
      ],
      [
        "format / locale",
        "Intl.NumberFormatOptions / string",
        "Format displayed numbers for the target locale.",
      ],
      ["incrementLabel / decrementLabel", "string", "Name each action in terms of the quantity."],
      ...inputProps,
    ],
    usage:
      "Use for quantities with a useful step size. Keep identifiers and values with leading zeros in TextInput.",
    accessibility:
      "Label the quantity and units. Arrow Up and Arrow Down step the value. Empty and zero are separate values.",
    states:
      "Adjust the goal in five-minute steps. At each limit the corresponding control becomes unavailable.",
  },
  Autocomplete: {
    group: "Forms",
    description: "Suggest known values while allowing new text.",
    anatomy:
      "A text field with a filtered list anchored to the input. The submitted value is the current text.",
    props: [
      suggestions,
      ["value / defaultValue", "string", "Controlled text or an initial value."],
      ["onValueChange", "(value: string) => void", "Receives typed text and selected suggestions."],
      ["openOnInputClick", "boolean", "Show matching items when pressed. Defaults to true."],
      ["maxLength", "number", "Limit typed text."],
      ...inputProps,
    ],
    usage:
      "Offer familiar choices when a new customer or book is equally valid. Choose Combobox when the user must select a listed value.",
    accessibility:
      "Keep the label visible. Navigate suggestions with arrows, select with Enter and dismiss with Escape.",
    states:
      "Type “The” for two matching titles. Enter an unlisted title and leave the field to keep it.",
  },
  Combobox: {
    group: "Forms",
    description: "Find one existing choice by typing part of its name.",
    anatomy:
      "Search and display the label. The form submits the selected value, which can be a stable ID.",
    props: [
      ["groupBy", "(option) => string", "Group options by label in first-seen order."],
      [
        "onQueryChange",
        "(query) => void",
        "Request results for the current text. Cancel outdated requests in your app.",
      ],
      ["loading", "boolean", "Show a search status and withhold stale results."],
      [
        "items",
        "readonly (string | SelectOption)[]",
        "A string serves as both label and value. For separate IDs, use { value, label, description?, disabled? }. Give each item a unique value.",
      ],
      [
        "value / defaultValue",
        "string | null",
        "Controlled or initial value. Pass the option’s value for a structured item. Null clears the selection.",
      ],
      [
        "onValueChange",
        "(value: string | null) => void",
        "Receives the selected value or null when cleared.",
      ],
      ["emptyMessage", "string", "Suggest a next step for an unsuccessful search."],
      ["triggerLabel", "string", "Accessible name for the list trigger. Defaults to Show options."],
      ...inputProps,
    ],
    usage:
      "Use when scanning all options is slow. Add descriptions to distinguish items with the same label. Choose Select for a short fixed list.",
    accessibility:
      "Use Field to name the input. Arrow keys highlight matches, Enter selects and Escape dismisses. A status message announces an empty result.",
    states:
      "Search for “Forma” and choose an office. Both offices share a name and have separate customer IDs. The archived customer is unavailable.",
  },
  Select: {
    group: "Forms",
    description: "Choose one value from a short, known set.",
    anatomy:
      "A trigger opens a list of options. Group labels and secondary descriptions help distinguish similar choices.",
    props: [
      [
        "options",
        "(SelectOption | SelectGroup)[]",
        "Use unique values. An option has a label, value, optional description and disabled flag. A group has a label and an options array.",
      ],
      ...selectedProps,
      size,
      ["placeholder", "string", "Defaults to Select… before the first choice."],
      ["icon", "ReactNode", "Optional leading visual."],
      ["name", "string", "Form submission key."],
      ["disabled / required", "boolean", "Set either flag on the control."],
    ],
    usage:
      "Group related items when it makes a list easier to scan. Keep the selected label concise without repeating the description.",
    accessibility:
      "Name the trigger. Open with Enter or Space, then navigate with arrows or type a label. Escape dismisses the list.",
    states:
      "Choose a goal to update the weekly total. The menu shows the selected item, group labels and an unavailable option.",
  },
  SegmentedControl: {
    group: "Forms",
    description: "Choose one setting from a short row of options.",
    anatomy: "A radio group with an optional leading icon per choice and one stop in the tab order.",
    props: [
      [
        "options",
        "readonly Choice[]",
        "Supply a value and label for each choice. An icon and disabled flag are optional.",
      ],
      ...selectedProps,
      size,
      ["name", "string", "Submit the selected value under this key."],
      [
        "required / disabled / readOnly",
        "boolean",
        "Require a choice, disable the whole group or prevent changes.",
      ],
    ],
    usage:
      "Use for mutually exclusive settings such as appearance or period. Use Tabs to switch entire panels.",
    accessibility:
      "Give the group a name. Tab reaches the selected option. Arrow keys move the selection. Space chooses a focused option.",
    states: "Choose a period to compare total time across a day, week or month.",
  },
  Tabs: {
    group: "Layout",
    description: "Switch between related views in the same space.",
    anatomy:
      "A named tab list connects each tab to its own panel. An underline follows the active view.",
    props: [
      [
        "items",
        "(Choice & { content: ReactNode })[]",
        "Each tab needs a unique value, label and panel content. Icon and disabled are optional.",
      ],
      ...selectedProps,
      ["activateOnFocus", "boolean", "Activate each tab on focus. Defaults to true."],
      [
        "keepMounted",
        "boolean",
        "Retain inactive panels when child state needs to survive a tab change.",
      ],
    ],
    usage:
      "Group alternate views of the same subject. Use links for navigation to another page. Prefer manual activation for expensive panels.",
    accessibility:
      "Name the tab list. Navigate with arrows and use Home or End to jump. In manual mode, Enter or Space activates the focused tab.",
    states:
      "Switch between current and upcoming books. With reduced motion the underline moves instantly.",
  },
} satisfies Record<string, Guide>;
