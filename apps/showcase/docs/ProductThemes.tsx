"use client";

import {
  Button,
  Dialog,
  DialogClose,
  Heading,
  Label,
  ListRow,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  TactProvider,
  Text,
} from "@tact-ui/react";
import { productThemes, type ProductThemeName } from "@tact-ui/tokens";
import { useId, useState } from "react";
import { Code } from "./Code";
import { productCode } from "./snippets";

const products = Object.keys(productThemes).map((value) => ({
  value,
  label: (value[0].toUpperCase() + value.slice(1)).replaceAll("-", " "),
}));

function NotificationPreview() {
  const [daily, setDaily] = useState(true);
  const [weekly, setWeekly] = useState(false);
  return (
    <Stack style={{ width: "min(100%, 22rem)" }}>
      <Heading>Notifications</Heading>
      <Stack gap="none">
        <ListRow
          title="Daily digest"
          description="Every morning"
          trailing={<Switch aria-label="Daily digest" checked={daily} onCheckedChange={setDaily} />}
        />
        <ListRow
          title="Weekly recap"
          description="Fridays at noon"
          trailing={<Switch aria-label="Weekly recap" checked={weekly} onCheckedChange={setWeekly} />}
        />
      </Stack>
      <Dialog
        size="sm"
        title="Notification summary"
        trigger={<Button>Review preferences</Button>}
        footer={<DialogClose variant="primary">Done</DialogClose>}
      >
        <Text>
          {daily && weekly
            ? "A daily digest every morning and a weekly recap on Fridays."
            : daily
              ? "A daily digest every morning."
              : weekly
                ? "A weekly recap on Fridays."
                : "All notifications are off."}
        </Text>
      </Dialog>
    </Stack>
  );
}

export function ProductThemes() {
  const id = useId();
  const [product, setProduct] = useState<ProductThemeName>("rezly-v1");
  const [appearance, setAppearance] = useState("system");
  const preset = productThemes[product];
  const swiftCase = product.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
  return (
    <>
      <div className="theme-controls">
        <Stack gap="sm">
          <Label htmlFor={id}>Product</Label>
          <Select
            id={id}
            size="sm"
            value={product}
            options={products}
            onValueChange={(value) => setProduct(value as ProductThemeName)}
          />
        </Stack>
        <fieldset>
          <legend>Appearance</legend>
          <SegmentedControl
            aria-label="Preview appearance"
            size="sm"
            value={appearance}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "System" },
            ]}
            onValueChange={setAppearance}
          />
        </fieldset>
      </div>
      <TactProvider
        className="guide-preview theme-sample"
        product={product}
        data-tact-theme={appearance === "system" ? undefined : appearance}
        style={{
          background: "var(--tact-color-canvas)",
          borderColor: "var(--tact-color-border-subtle)",
        }}
      >
        <NotificationPreview />
      </TactProvider>
      <Text as="p" size="label" tone="secondary" role="status">
        {preset.typography[0].toUpperCase() + preset.typography.slice(1)} type · {preset.corners} corners · {preset.density} density ·{" "}
        {preset.motionScale * 100}% motion duration
      </Text>
      <h2>React</h2>
      <p>
        Wrap a screen or set <code>data-tact-product="{product}"</code> on your HTML root. Each product
        scope follows system appearance by default. Override it with <code>data-tact-theme</code>.
        Set <code>corners</code> or <code>data-tact-density</code> independently.
      </p>
      <Code label="Copy React theme">{productCode(product, appearance)}</Code>
      <h2>SwiftUI</h2>
      <p>
        Apply the preset to your root view. Native text follows Dynamic Type and the system appearance.
        Compact spacing tightens rows while buttons retain their touch targets. Both platforms respect
        Reduce Motion.
      </p>
      <Code language="swift" label="Copy SwiftUI theme">{`import SwiftUI
import TactUI

struct Product<Content: View>: View {
    @ViewBuilder var content: () -> Content

    var body: some View {
        content().tactProductTheme(.${swiftCase})
    }
}`}</Code>
    </>
  );
}
