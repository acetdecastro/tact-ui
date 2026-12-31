"use client";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Field,
  TextInput,
  Textarea,
} from "@tact-ui/react";

export function AccordionExample() {
  return (
    <Accordion defaultValue={["book"]} keepMounted>
      <AccordionItem value="book">
        <AccordionTrigger>Book details</AccordionTrigger>
        <AccordionPanel>
          <Field label="Book title">
            <TextInput defaultValue="The Creative Act" />
          </Field>
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="notes">
        <AccordionTrigger>Reading notes</AccordionTrigger>
        <AccordionPanel>
          <Field label="Session notes">
            <Textarea rows={3} placeholder="What stood out today?" />
          </Field>
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
