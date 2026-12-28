"use client";
import { useState } from "react";
import { Avatar, Field, Inline, TextInput } from "@tact-ui/react";

export function AvatarExample() {
  const [name, setName] = useState("Mia Santos");
  return (
    <Inline style={{ width: "min(100%, 20rem)", flexWrap: "nowrap" }}>
      <Avatar name={name} size="lg" />
      <Field label="Display name" style={{ flex: 1, minWidth: 0 }}>
        <TextInput value={name} onValueChange={setName} clearable placeholder="Full name" />
      </Field>
    </Inline>
  );
}
