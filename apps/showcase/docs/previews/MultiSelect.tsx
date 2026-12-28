"use client";
import { useState } from "react";
import { MultiSelect } from "@tact-ui/react";

export function MultiSelectExample() {
  const [value, setValue] = useState(["Design"]);
  return (
    <MultiSelect
      label="Teams"
      value={value}
      onValueChange={setValue}
      options={["Design", "Engineering", "Research"].map((label) => ({ value: label, label }))}
    />
  );
}
