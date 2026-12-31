"use client";
import { useRef, useState } from "react";
import {
  Button,
  Dialog,
  DialogClose,
  Field,
  ListRow,
  Metric,
  Notice,
  NumberField,
  SegmentedControl,
  Stack,
  Text,
} from "@tact-ui/react";

type Plan = { cycle: string; seats: number };
function price({ cycle, seats }: Plan) {
  return cycle === "annual" ? `$${seats * 120} / year` : `$${seats * 12} / month`;
}

export function PlanChange({ initial, change }: { initial: Plan; change(plan: Plan): Promise<Plan> }) {
  const [current, setCurrent] = useState(initial);
  const [cycle, setCycle] = useState(initial.cycle);
  const [seats, setSeats] = useState<number | null>(initial.seats);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const changeSeats = useRef<HTMLInputElement>(null);
  const valid = seats != null && Number.isInteger(seats) && seats >= 1 && seats <= 20;
  const next = valid ? { cycle, seats } : null;

  async function confirm() {
    if (!next || pending) return;
    setPending(true);
    setError(false);
    try {
      const updated = await change(next);
      setCurrent(updated);
      setCycle(updated.cycle);
      setSeats(updated.seats);
      setOpen(false);
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <Stack style={{ width: "min(100%, 24rem)" }}>
      <ListRow
        title="Current plan"
        description={`Team · ${current.seats} seats`}
        trailing={price(current)}
      />
      <SegmentedControl
        aria-label="Billing cycle"
        value={cycle}
        onValueChange={setCycle}
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "annual", label: "Annual" },
        ]}
      />
      <Field
        label="Seats"
        hint={cycle === "annual" ? "$120 per person each year" : "$12 per person each month"}
        error={!valid && "Choose between 1 and 20 seats."}
      >
        <NumberField
          ref={changeSeats}
          min={1}
          max={20}
          value={seats}
          onValueChange={setSeats}
          incrementLabel="Add seat"
          decrementLabel="Remove seat"
        />
      </Field>
      <Metric role="status" label="Next bill" value={next ? price(next) : "—"} />
      <Dialog
        title="Review subscription"
        size="sm"
        open={open}
        finalFocus={changeSeats}
        onOpenChange={(value) => {
          if (pending) return;
          setError(false);
          setOpen(value);
        }}
        trigger={
          <Button disabled={!next || (cycle === current.cycle && seats === current.seats)}>
            Review change
          </Button>
        }
        footer={
          <>
            <DialogClose variant="ghost" disabled={pending}>
              Cancel
            </DialogClose>
            <Button loading={pending} focusableWhenDisabled onClick={confirm}>
              Confirm change
            </Button>
          </>
        }
      >
        <Text>
          At renewal, your team will pay {next && price(next)} for {seats} seats. Nothing is due today.
        </Text>
        <Notice tone="error" message={error && "Your change couldn’t be confirmed. Try again."} />
      </Dialog>
    </Stack>
  );
}

export default function PlanExample() {
  return <PlanChange initial={{ cycle: "monthly", seats: 3 }} change={async (next) => next} />;
}
