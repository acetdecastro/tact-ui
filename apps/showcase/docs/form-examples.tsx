"use client";

import {
  Autocomplete,
  Combobox,
  Field,
  NumberField,
  SearchIcon,
  SegmentedControl,
  Select,
  Stack,
  Tabs,
  Text,
  Textarea,
  TextInput,
} from "@tact-ui/react";
import { useState } from "react";

export function TextInputExample() {
  const [query, setQuery] = useState("");
  const books = ["Norwegian Wood", "The Creative Act"];
  const matches = books.filter((book) => book.toLowerCase().includes(query.toLowerCase().trim()));
  return (
    <Stack style={{ width: "min(100%, 21rem)" }}>
      <Field label="Search books">
        <TextInput
          type="search"
          leading={<SearchIcon size={16} />}
          clearable
          clearLabel="Clear book search"
          value={query}
          onValueChange={setQuery}
          placeholder="Book title"
        />
      </Field>
      <output>{matches.join(" · ") || "No books found"}</output>
    </Stack>
  );
}

export function TextareaExample() {
  const [note, setNote] = useState("");
  return (
    <Field
      label="Reading note"
      hint={`${160 - note.length} characters remaining`}
      style={{ width: "min(100%, 21rem)" }}
    >
      <Textarea
        name="note"
        rows={3}
        maxLength={160}
        value={note}
        onValueChange={setNote}
        placeholder="What stayed with you?"
      />
    </Field>
  );
}

export function NumberFieldExample() {
  const [goal, setGoal] = useState<number | null>(30);
  return (
    <Field
      label="Daily reading goal"
      hint={goal == null ? "Enter minutes" : `${goal * 7} minutes per week`}
      style={{ width: "min(100%, 15rem)" }}
    >
      <NumberField
        name="minutes"
        min={5}
        max={120}
        step={5}
        value={goal}
        onValueChange={setGoal}
        incrementLabel="Add five minutes"
        decrementLabel="Subtract five minutes"
      />
    </Field>
  );
}

export function AutocompleteExample() {
  return (
    <Field
      label="Book title"
      hint="Pick a suggestion or enter a new title."
      style={{ width: "min(100%, 21rem)" }}
    >
      <Autocomplete
        name="book"
        placeholder="Start typing a title"
        items={["The Creative Act", "The Design of Everyday Things", "Norwegian Wood", "Just Kids"]}
      />
    </Field>
  );
}

export function ComboboxExample() {
  const customers = [
    { value: "c-11", label: "Forma Studio", description: "Manila office" },
    { value: "c-24", label: "Forma Studio", description: "Cebu office" },
    { value: "c-35", label: "Isla Coffee" },
    { value: "c-42", label: "Makati Press", description: "Archived", disabled: true },
    { value: "c-53", label: "Sinta Design" },
  ];
  const [customerId, setCustomerId] = useState<string | null>(null);
  const customer = customers.find((item) => item.value === customerId);
  return (
    <Field
      label="Customer"
      hint={
        customer
          ? `Invoices for ${[customer.label, customer.description].filter(Boolean).join(" · ")}`
          : "Choose an existing customer."
      }
      style={{ width: "min(100%, 21rem)" }}
    >
      <Combobox
        name="customer"
        placeholder="Search customers"
        items={customers}
        value={customerId}
        onValueChange={setCustomerId}
      />
    </Field>
  );
}

export function SelectExample() {
  const [goal, setGoal] = useState("30");
  return (
    <Stack gap="sm">
      <Select
        aria-label="Daily goal"
        value={goal}
        onValueChange={setGoal}
        options={[
          {
            label: "Every day",
            options: [
              { label: "15 minutes", value: "15", description: "A short break" },
              { label: "30 minutes", value: "30", description: "One chapter" },
            ],
          },
          {
            label: "Long sessions",
            options: [
              { label: "60 minutes", value: "60" },
              { label: "Custom goal", value: "custom", disabled: true },
            ],
          },
        ]}
      />
      <output>Weekly goal · {Number(goal) * 7} min</output>
    </Stack>
  );
}

export function SegmentedControlExample() {
  const [period, setPeriod] = useState("week");
  return (
    <Stack gap="sm" style={{ width: "min(100%, 17rem)" }}>
      <SegmentedControl
        aria-label="Reading period"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
        value={period}
        onValueChange={setPeriod}
      />
      <output style={{ textAlign: "center" }}>
        {period === "day"
          ? "24 minutes"
          : period === "week"
            ? "2 hours, 15 minutes"
            : "8 hours, 40 minutes"}
      </output>
    </Stack>
  );
}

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
