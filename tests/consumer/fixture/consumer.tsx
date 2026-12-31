import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  ActionBar,
  Autocomplete,
  Avatar,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Collapsible,
  CollapsibleIndicator,
  Combobox,
  DateField,
  Dialog,
  DialogClose,
  Field,
  Heading,
  Kbd,
  KbdGroup,
  Metric,
  Notice,
  NumberField,
  PlusIcon,
  Popover,
  PopoverClose,
  Progress,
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
      <Stack ref={scrollbarRef} gap="lg" style={{ overflow: "auto" }}>
        <ActionBar count={0} onClear={() => {}}>
          <Button>Export</Button>
        </ActionBar>
        <Card className="p-4" size={theme === "light" ? "default" : "sm"}>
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
            <Collapsible
              trigger={
                <Button variant="ghost">
                  Collection details <CollapsibleIndicator />
                </Button>
              }
            >
              <Progress aria-label="Invoices paid" value={3} max={5} variant="segmented" />
              <Popover title="Account owner" trigger={<Button variant="ghost">View owner</Button>}>
                <Avatar name="Mia Santos" />
                <PopoverClose>Done</PopoverClose>
              </Popover>
            </Collapsible>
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
              <Field label="Due date">
                <DateField name="due" defaultValue="2027-02-13" />
              </Field>
              <Field label="Quantity">
                <NumberField name="quantity" defaultValue={1} min={1} />
              </Field>
              <Notice tone="information" message="Prices include tax." />
            </Dialog>
          </CardFooter>
        </Card>
        <Accordion>
          <AccordionItem value="due">
            <AccordionTrigger>Payment terms</AccordionTrigger>
            <AccordionPanel>
              <p>Due in 30 days</p>
              <p>
                Press{" "}
                <KbdGroup>
                  <Kbd>Shift</Kbd>+<Kbd>Tab</Kbd>
                </KbdGroup>{" "}
                to move back.
              </p>
            </AccordionPanel>
          </AccordionItem>
          <AccordionItem value="currency">
            <AccordionTrigger>Currency</AccordionTrigger>
            <AccordionPanel>Philippine peso</AccordionPanel>
          </AccordionItem>
        </Accordion>
      </Stack>
      <div className="notice-samples">
        {(["neutral", "information", "success", "warning", "error"] as const).map((tone) => (
          <Notice
            key={tone}
            tone={tone}
            message={tone}
            action={
              <Button variant="ghost" size="sm">
                Details
              </Button>
            }
            onDismiss={() => {}}
          />
        ))}
      </div>
    </section>
  ));
}

const app = document.getElementById("app");
if (app) createRoot(app).render(<Consumer />);
