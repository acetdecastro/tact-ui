"use client";

import { useState } from "react";
import { Card, Heading, Inline, SegmentedControl, Switch, Tabs, type TactCorners } from "@tact-ui/react";
import { CornerControl } from "../components/Appearance";
import { Code } from "./Code";
import { cards, cardCode } from "./tailwind";

export function TailwindPreview() {
  const [theme, setTheme] = useState("light");
  const [corners, setCorners] = useState<TactCorners>("round");
  return (
    <>
      <div className="theme-controls">
        <fieldset>
          <legend>Appearance</legend>
          <SegmentedControl
            aria-label="Preview appearance"
            size="sm"
            value={theme}
            options={[
              { label: "Light", value: "light" },
              { label: "Dark", value: "dark" },
            ]}
            onValueChange={setTheme}
          />
        </fieldset>
        <CornerControl value={corners} onChange={setCorners} />
      </div>
      <div className="tailwind-samples" data-tact-theme={theme} data-tact-corners={corners}>
        {cards.map(({ name, classes }) => (
          <fieldset key={name}>
            <legend>{name}</legend>
            <Card className={classes}>
              <Heading>Weekly digest</Heading>
              <Inline gap="sm">
                <Switch aria-label="Email me" defaultChecked />
                Email me
              </Inline>
            </Card>
          </fieldset>
        ))}
      </div>
      <Tabs
        aria-label="Card source"
        items={cards.map(({ name, classes }) => ({
          label: name,
          value: name,
          content: <Code label={`Copy ${name} card`}>{cardCode(classes)}</Code>,
        }))}
      />
    </>
  );
}
