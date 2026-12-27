import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
import {
  Autocomplete,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Combobox,
  Dialog,
  DialogClose,
  Field,
  Heading,
  Metric,
  Notice,
  NumberField,
  PlusIcon,
  SegmentedControl,
  Stack,
  scrollbarRef,
} from "@tact-ui/react";
import { createRoot } from "react-dom/client";

function Consumer() {
  return (["light", "dark"] as const).map((theme) => (
    <section
      key={theme}
      aria-label={theme}
      data-tact-theme={theme}
      data-tact-density={theme === "dark" ? "compact" : "comfortable"}
      style={{ background: "var(--tact-color-canvas)" }}
    >
      <Stack ref={scrollbarRef} className="tact-scrollbar" gap="lg" style={{ overflow: "auto" }}>
        <Card size={theme === "light" ? "default" : "sm"}>
          <CardHeader>
            <CardTitle>
              <Heading>Invoices</Heading>
            </CardTitle>
            <CardDescription>Revenue for the selected period.</CardDescription>
            <CardAction>
              <SegmentedControl
                aria-label="Invoice period"
                defaultValue="month"
                options={[
                  { value: "month", label: "Month" },
                  { value: "year", label: "Year" },
                ]}
              />
            </CardAction>
          </CardHeader>
          <CardContent>
            <Metric label="Total revenue" value="₱126,000.00" />
          </CardContent>
          <CardFooter>
            <Dialog
              title="New invoice"
              description="Prepare an invoice."
              trigger={
                <Button>
                  <PlusIcon /> New invoice
                </Button>
              }
              footer={<DialogClose variant="primary">Save</DialogClose>}
            >
              <Field label="Customer">
                <Autocomplete items={["Isla Coffee", "Sinta Design"]} name="customer" />
              </Field>
              <Field label="Project">
                <Combobox
                  name="project"
                  items={[
                    { value: "launch", label: "Website launch", description: "Design" },
                    { value: "print", label: "Print proofs", disabled: true },
                  ]}
                />
              </Field>
              <Field label="Quantity">
                <NumberField name="quantity" defaultValue={1} min={1} />
              </Field>
              <Notice tone="information" message="Prices include tax." />
            </Dialog>
          </CardFooter>
        </Card>
      </Stack>
    </section>
  ));
}

const app = document.getElementById("app");
if (app) createRoot(app).render(<Consumer />);
