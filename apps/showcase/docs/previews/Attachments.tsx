"use client";
import { useId, useRef, useState } from "react";
import {
  Button,
  FileUpload,
  IconButton,
  ListRow,
  Notice,
  Stack,
  Text,
  UploadIcon,
  XIcon,
} from "@tact-ui/react";

function fileKey(file: File) {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export function Attachments({ upload }: { upload(data: FormData): Promise<void> }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState(0);
  const picker = useRef<HTMLInputElement>(null);
  const hint = useId();

  function add(selected: File[]) {
    const unique = new Map([...files, ...selected].map((file) => [fileKey(file), file]));
    setUploaded(0);
    if (selected.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Selection skipped. Choose files up to 5 MiB each.");
    } else if (unique.size > 3) {
      setError("Selection skipped. Attach up to three files at a time.");
    } else {
      setError("");
      setFiles([...unique.values()]);
    }
  }

  async function submit() {
    if (pending || !files.length) return;
    setPending(true);
    setError("");
    const data = new FormData();
    for (const file of files) data.append("attachments", file);
    try {
      await upload(data);
      setUploaded(files.length);
      setFiles([]);
    } catch {
      setError("Upload failed. Your files are still selected. Try again.");
    } finally {
      setPending(false);
      requestAnimationFrame(() => picker.current?.focus());
    }
  }

  return (
    <Stack style={{ width: "min(100%, 28rem)" }}>
      <Stack gap="xs">
        <FileUpload
          label="Attach files"
          multiple
          disabled={pending}
          ref={picker}
          aria-describedby={hint}
          onChange={(event) => {
            add(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
        <Text id={hint} size="label" tone="secondary">
          Up to 3 files · 5 MiB each
        </Text>
      </Stack>
      {files.length > 0 && (
        <Stack gap="none">
          {files.map((file) => (
            <ListRow
              key={fileKey(file)}
              title={file.name}
              description={`${Math.ceil(file.size / 1024)} KiB`}
              trailing={
                <IconButton
                  aria-label={`Remove ${file.name}`}
                  disabled={pending}
                  onClick={() => {
                    setFiles(files.filter((item) => item !== file));
                    setError("");
                    picker.current?.focus();
                  }}
                >
                  <XIcon />
                </IconButton>
              }
            />
          ))}
        </Stack>
      )}
      <Button disabled={!files.length} loading={pending} onClick={submit}>
        <UploadIcon /> Upload {files.length || ""} {files.length === 1 ? "file" : "files"}
      </Button>
      <Notice
        tone={error ? "error" : "success"}
        message={error || (uploaded > 0 && `${uploaded} ${uploaded === 1 ? "file" : "files"} attached.`)}
      />
    </Stack>
  );
}

export default function UploadExample() {
  return <Attachments upload={async () => {}} />;
}
