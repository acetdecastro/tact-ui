"use client";
import { Button, Inline, Notice, PlusIcon, Stack, Text } from "@tact-ui/react";
import { useRef, useState } from "react";

export function NoticeExample() {
  const [minutes, setMinutes] = useState(10);
  const [show, setShow] = useState(false);
  const log = useRef<HTMLButtonElement>(null);
  function dismiss() {
    setShow(false);
    log.current?.focus();
  }
  return (
    <Stack>
      <Inline>
        <Text>{minutes} min today</Text>
        <Button
          ref={log}
          onClick={() => {
            setMinutes(minutes + 5);
            setShow(true);
          }}
        >
          <PlusIcon /> Log 5 min
        </Button>
      </Inline>
      <Notice
        tone="success"
        message={show ? `5 min logged · ${minutes} min total` : null}
        onDismiss={dismiss}
        action={
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setMinutes(minutes - 5);
              dismiss();
            }}
          >
            Undo
          </Button>
        }
      />
    </Stack>
  );
}
