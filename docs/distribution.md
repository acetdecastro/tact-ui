# Using tact-ui in another app

## Install

Start with a project that uses React 19 and React DOM 19. Use Node.js 24 and npm 11 on macOS or Linux. Extract the entire `tact-ui-2.3.0.zip` archive, then run one command from your app’s directory, alongside its `package.json`. Replace the path with the extracted folder.

```sh
node "/path/to/tact-ui-2.3.0/install.mjs"
```

The installer checks both archives against the checksums in `release.json`, copies them into `vendor/tact-ui/2.3.0/` and installs the matching React and token packages together. npm writes relative `file:` dependencies to your manifest and updates the lockfile. Public dependencies such as Base UI and Kubai come from your npm registry or cache. The two tact-ui packages stay local.

The installer checks the app directory for `pnpm-lock.yaml`, `yarn.lock`, `bun.lock` or `bun.lockb` and runs that manager’s `add` command with both relative tarballs. Without one of these files it uses npm. Conflicting managers stop installation. Run from the lockfile directory and keep the matching lockfile. If your manager resolves transitive dependencies independently, point `@tact-ui/tokens` at `file:./vendor/tact-ui/2.3.0/tact-ui-tokens-2.3.0.tgz` in its overrides or resolutions before installing. The clean installation checks below use npm.

Keep **both tarballs**, `package.json` and `package-lock.json` together in your app. If your ignore rules exclude `*.tgz`, allow these two files. A fresh checkout can then run `npm ci` without the extracted ZIP or the tact-ui repository.

## Offline reference and focused imports

Read the installed catalog with `require("@tact-ui/react/catalog.json")` in Node. It includes component exports, props, tokens, icons and the design guide. The original root exports remain available.

```tsx
import { Calendar, DateField, DateRangePicker } from "@tact-ui/react/calendar";
import { LineChart, Sparkline, Trend } from "@tact-ui/react/charts";
import { DataTable, DataTableRow, TableCell } from "@tact-ui/react/data-table";
```

## Render a control

Import the styles once at your app entry point. In the Next.js App Router, put the imports in `app/layout.tsx`. The optional font stylesheet serves Sunghyun Sans locally. The other stylesheet contains the tokens and precompiled component styles, including in an app without Tailwind.

```tsx
import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
```

Use the React package for the controls. Name each field and set theme and density at the product boundary.

```tsx
"use client";

import { Field, NumberField } from "@tact-ui/react";

export default function ReadingGoal() {
  return (
    <section data-tact-theme="system" data-tact-density="comfortable">
      <Field label="Minutes per day">
        <NumberField name="minutes" defaultValue={30} min={5} max={120} step={5} />
      </Field>
    </section>
  );
}
```

## Update or recover

Run the next release’s installer from the same app directory. Each version has its own folder. Run your app’s checks before removing older archives. Repeating an install of the same archives is safe. If a different build occupies the same version, the installer stops before replacing it. Check the release source and retain the matching archives and lockfile for rollback.

To install manually, copy both tarballs into your app’s versioned vendor directory and pass both paths to one npm command.

```sh
npm install ./vendor/tact-ui/2.3.0/tact-ui-tokens-2.3.0.tgz ./vendor/tact-ui/2.3.0/tact-ui-react-2.3.0.tgz
```

## Build a local release

In the tact-ui repository, install the locked dependencies with `npm ci` and run `npm run pack:local`. The packager uses the system `zip` command and writes the ZIP and two individual tarballs to `artifacts/`. The ZIP contains a single versioned directory with this guide, the installer, release metadata and both tarballs. It contains no showcase, source checkout or project dependencies outside those packages.

Run `npm run test:consumer` with `zip`, `unzip` and Playwright Chromium available to check the extracted installer, a clean install from the consumer lockfile, TypeScript, bundle contents and rendering in plain React and Tailwind hosts.
