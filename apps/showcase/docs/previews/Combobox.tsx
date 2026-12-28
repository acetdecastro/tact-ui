"use client";
import { Combobox, Field } from "@tact-ui/react";
import { useState, useEffect } from "react";

export function ComboboxExample() {
  const customers = [
    { value: "c-11", label: "Forma Studio", description: "Manila office" },
    { value: "c-24", label: "Forma Studio", description: "Cebu office" },
    { value: "c-35", label: "Isla Coffee" },
    { value: "c-42", label: "Makati Press", description: "Archived", disabled: true },
    { value: "c-53", label: "Sinta Design" },
  ];
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState("");
  useEffect(() => {
    const request = setTimeout(() => setReady(query), 180);
    return () => clearTimeout(request);
  }, [query]);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const customer = customers.find((item) => item.value === customerId);
  return (
    <Field
      label="Customer"
      hint={
        customer
          ? `Invoices for ${[customer.label, customer.description].filter(Boolean).join(" · ")}`
          : "Choose an existing customer."
      }
      style={{ width: "min(100%, 21rem)" }}
    >
      <Combobox
        name="customer"
        placeholder="Search customers"
        items={customers}
        groupBy={(item) => (item.disabled ? "Archived customers" : "Active customers")}
        onQueryChange={setQuery}
        loading={query !== ready && !customers.some((item) => item.label === query)}
        value={customerId}
        onValueChange={setCustomerId}
      />
    </Field>
  );
}
