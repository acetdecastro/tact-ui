# React

Use React 19 and React DOM 19. Keep the matching `@tact-ui/react` and `@tact-ui/tokens` archives in `vendor/tact-ui/<version>/` with the app's manifest and lockfile. Import `@tact-ui/react/styles.css` once at the entry point or Next.js root layout. For the bundled Sunghyun Sans, import `@tact-ui/react/fonts.css` first. Tailwind is optional.

Query a single installed guide from the app directory by changing the last argument.

```sh
node -e 'const {version,components}=require("@tact-ui/react/catalog.json"); console.log(version,components.find(c=>c.exports.includes(process.argv[1])))' TextInput
```

The catalog also exposes `patterns`, `icons` and `tokens`. Use the package's `/calendar`, `/charts`, `/data-table` and `/icons` entry points for focused imports. Use the supplied icons and label every `IconButton` with `aria-label`.

## Mobile lists

Keep search and the primary action visible. Group secondary commands in a named `Menu`. For advanced filters, style a `Dialog` as a bottom sheet in the app. Keep a draft until Apply and discard it on dismissal. If a menu item opens the sheet, set `finalFocus` to the persistent menu button or a visible fallback such as search. Test rotation with the sheet open. The showcase's `ResponsivePanel` and `RecordTools` are app code, outside the public React package.

## Shared edits and recovery

Look up `Conflicting edits` for a versioned save or `Offline recovery` for a dropped connection. In the former, key the editor by record ID so a refresh of the same record preserves the draft. Compare the submitted revision and enforce write access in the app’s service. On conflict, focus the latest text and require an explicit choice before replacing it. On lost edit access, leave the draft selectable if the user still has read access.

For validation, pass the error to `Field` and focus the affected input once its description updates. For network failures, keep the retry action reachable. Check keyboard navigation in Chromium, Firefox and WebKit, including clearing a prefilled `DateField`.

## Edit a name

Keep client state close to the form. Supply a visible label through `Field`. Its `error` marks the input invalid and announces the message. `TextInput.onValueChange` receives a string.

```tsx
"use client";
import { useRef, useState } from "react";
import { Button, Field, Stack, TextInput } from "@tact-ui/react";

export function NameEditor({ save }: { save: (name: string) => void }) {
  const field = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [attempted, setAttempted] = useState(false);
  const trimmed = name.trim();
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      setAttempted(true);
      if (!trimmed) return field.current?.focus();
      save(trimmed);
    }}>
      <Stack>
        <Field label="Display name" error={attempted && !trimmed && "Enter a display name."}>
          <TextInput ref={field} name="name" value={name} onValueChange={setName} />
        </Field>
        <Button type="submit">Save name</Button>
      </Stack>
    </form>
  );
}
```

For an asynchronous save, guard repeat submissions, bind `Button.loading` to the request and announce the outcome after it settles. For a dialog, pass a single trigger to `Dialog`, focus the field on open and check Escape and focus return. Compose Base UI triggers with `render` where supported, preserving refs and keyboard behavior.

Scope product and corners with `TactProvider`. Use `data-tact-theme` and `data-tact-density` for appearance and spacing. Prefer variables such as `--tact-color-text-secondary` and `--tact-radius-control`. Check keyboard traversal and visible focus at both densities.
