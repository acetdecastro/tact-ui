"use client";
import { TextInput, InputGroup } from "@tact-ui/react";

export function InputGroupExample() {
  return (
    <InputGroup label="Contact">
      <TextInput aria-label="Name" placeholder="Name" />
      <TextInput type="email" aria-label="Email" placeholder="Email" />
    </InputGroup>
  );
}
