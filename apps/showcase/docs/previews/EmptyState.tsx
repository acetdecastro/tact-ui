"use client";
import { useRef, useState } from "react";
import { Button, EmptyState, Inline, LayeredBookIcon, Text } from "@tact-ui/react";

export function EmptyStateExample() {
  const [added, setAdded] = useState(false);
  const restore = useRef(false);
  function toggle() {
    restore.current = true;
    setAdded(!added);
  }
  function focusNext(button: HTMLElement | null) {
    if (button && restore.current) {
      button.focus();
      restore.current = false;
    }
  }
  return added ? (
    <Inline>
      <Text>Norwegian Wood</Text>
      <Button ref={focusNext} variant="secondary" size="sm" onClick={toggle}>
        Remove
      </Button>
    </Inline>
  ) : (
    <EmptyState
      icon={<LayeredBookIcon size={48} color="var(--tact-color-information)" />}
      title="No books yet"
      description="Start a reading list with a sample book."
    >
      <Button ref={focusNext} onClick={toggle}>
        Add sample book
      </Button>
    </EmptyState>
  );
}
