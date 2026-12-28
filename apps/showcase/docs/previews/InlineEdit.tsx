"use client";
import { useState } from "react";
import { InlineEdit } from "@tact-ui/react";

export function InlineEditExample() {
  const [title, setTitle] = useState("Website launch");
  return <InlineEdit label="project name" value={title} onSave={setTitle} maxLength={72} />;
}
