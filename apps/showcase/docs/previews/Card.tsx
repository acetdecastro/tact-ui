"use client";
import { useState } from "react";
import {
  ArrowUpRightIcon,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CheckIcon,
  Heading,
  IconButton,
  Tabs,
} from "@tact-ui/react";

export function CardExample() {
  const [done, setDone] = useState(false);
  const task = (
    <Card>
      <CardHeader>
        <CardTitle>
          <Heading level={3}>Website launch</Heading>
        </CardTitle>
        <CardDescription role="status">{done ? 6 : 5} of 6 tasks complete</CardDescription>
        <CardAction>
          <IconButton
            aria-label="Open Relay"
            role="link"
            size="sm"
            nativeButton={false}
            render={<a href="/examples/relay" />}
          >
            <ArrowUpRightIcon size={16} />
          </IconButton>
        </CardAction>
      </CardHeader>
      <CardContent>Approve final copy</CardContent>
      <CardFooter>
        <Button
          aria-label="Complete task"
          aria-pressed={done}
          onClick={() => setDone(!done)}
          alternate={{
            when: done,
            content: (
              <>
                <CheckIcon /> Complete
              </>
            ),
          }}
        >
          Complete task
        </Button>
      </CardFooter>
    </Card>
  );
  const summary = (
    <Card size="sm">
      <CardHeader>
        <CardTitle>
          <Heading level={3}>Website launch</Heading>
        </CardTitle>
        <CardDescription>Publish the studio site and portfolio.</CardDescription>
      </CardHeader>
    </Card>
  );
  return (
    <div style={{ width: "100%", maxWidth: "24rem" }}>
      <Tabs
        aria-label="Card examples"
        items={[
          { value: "task", label: "With actions", content: task },
          { value: "summary", label: "Minimal", content: summary },
        ]}
      />
    </div>
  );
}
