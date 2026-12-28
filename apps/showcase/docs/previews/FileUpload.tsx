"use client";
import { useState } from "react";
import { FileUpload, Stack } from "@tact-ui/react";

export function FileUploadExample() {
  const [name, setName] = useState("");
  return (
    <Stack>
      <FileUpload
        label="Choose a local file"
        onChange={(event) => setName(event.target.files?.[0]?.name ?? "")}
      />
      <output>{name}</output>
    </Stack>
  );
}
