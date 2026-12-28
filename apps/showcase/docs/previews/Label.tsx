"use client";
import { useId } from "react";
import { Label, Stack, TextInput } from "@tact-ui/react";

export function LabelExample() {
  const id = useId();
  return (
    <Stack gap="sm">
      <Label htmlFor={id}>Book title</Label>
      <TextInput id={id} name="title" defaultValue="The Creative Act" />
    </Stack>
  );
}
