"use client";
import { useEffect, useState } from "react";
import { Button, CheckIcon, Inline, PlusIcon, Stack } from "@tact-ui/react";

export function ButtonExample() {
  const [minutes, setMinutes] = useState(10);
  const [state, setState] = useState("idle");
  const saving = state === "saving";
  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(
      () => {
        if (state === "saving") setMinutes((value) => value + 5);
        setState(state === "saving" ? "logged" : "idle");
      },
      state === "saving" ? 650 : 1400,
    );
    return () => window.clearTimeout(timer);
  }, [state]);
  function changeMinutes(value: number) {
    setState("idle");
    setMinutes(value);
  }
  return (
    <Stack>
      <output>{minutes} min today</output>
      <Inline gap="sm">
        <Button
          aria-label="Log 5 min"
          loading={saving}
          focusableWhenDisabled
          onClick={() => setState("saving")}
          alternate={{
            when: state === "logged",
            content: (
              <>
                <CheckIcon />
                Logged
              </>
            ),
          }}
        >
          <PlusIcon /> Log 5 min
        </Button>
        <Button
          variant="secondary"
          disabled={saving || !minutes}
          onClick={() => changeMinutes(minutes - 5)}
        >
          Undo 5 min
        </Button>
        <Button variant="destructive" disabled={saving || !minutes} onClick={() => changeMinutes(0)}>
          Clear
        </Button>
        <Button variant="ghost" disabled={saving || minutes === 10} onClick={() => changeMinutes(10)}>
          Reset
        </Button>
      </Inline>
    </Stack>
  );
}
