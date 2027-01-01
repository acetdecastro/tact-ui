# Using tact-ui in another app

## Install

Use Node.js 24, npm 11 and Git. In your app’s root, choose one command. npx fetches the installer directly from GitHub. Keep the full path and `cli-v2.10.1` tag because the npm name `tact-ui` belongs to another project. Omit `--skill` from either `init` command for just the library.

For an upgrade, [back up any existing skill first](#update-or-recover). For direct downloads, the [2.10.1 release](https://github.com/acetdecastro/tact-ui/releases/tag/v2.10.1) includes the React, SwiftUI and Rezly ZIPs, the CLI tarball and their SHA-256 checksums.

### React and the agent skill

Run alongside `package.json` in an app with React 19 and React DOM 19.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --skill
```

Commit the two tarballs under `vendor/tact-ui/2.10.1/` with your manifest and lockfile. [Load the styles once](#render-a-control) in your app entry point.

### SwiftUI and the agent skill

Use Swift 6 and target iOS 16 or later.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --platform swift --skill
```

Add `Vendor/TactUI-2.10.1` as a local package in Xcode. Link `TactUI` and, for direct token access, `TactTokens`. Commit the package with its license and notice. The [SwiftUI guide](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/docs/swiftui.md#install) also covers Swift Package Manager.

### Agent skill only

For an existing tact-ui app on either platform, run this command to leave dependencies unchanged.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 skill install
```

All three commands add `.agents/skills/tact-ui/`. Start a new session in the project and ask `$tact-ui` for a React or SwiftUI example. The [CLI guide](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/docs/cli.md) covers global installation, dry runs and the offline catalog.

## Install React from a ZIP

If you have `tact-ui-2.10.1.zip`, you can run the web installer directly on macOS or Linux. Extract the entire archive. From your React 19 app directory, replace the path below with the extracted folder.

```sh
node "/path/to/tact-ui-2.10.1/install.mjs"
```

The installer checks both archives against the checksums in `release.json`, copies them into `vendor/tact-ui/2.10.1/` and installs the matching React and token packages together. npm writes relative `file:` dependencies to your manifest and updates the lockfile. Public dependencies such as Base UI and Kubai come from your npm registry or cache. The two tact-ui packages stay local.

The installer checks the app directory for `pnpm-lock.yaml`, `yarn.lock`, `bun.lock` or `bun.lockb` and runs that manager’s `add` command with both relative tarballs. Without one of these files it uses npm. Conflicting managers stop installation. Run from the lockfile directory and keep the matching lockfile. If your manager resolves transitive dependencies independently, point `@tact-ui/tokens` at `file:./vendor/tact-ui/2.10.1/tact-ui-tokens-2.10.1.tgz` in its overrides or resolutions before installing. The clean installation checks below use npm.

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

Run the new installer from the same app directory. The packages use versioned folders. The agent skill has a fixed location, so move any previous copy outside the skills directory before installing the new one. Preserve local edits. Repeating an install keeps matching files. A different build at the same destination stops installation. Retain the previous vendor folder, project files and skill for rollback. See the [2.10.0 to 2.10.1 migration guide](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/MIGRATION.md#moving-from-2100-to-2101) for platform-specific steps.

To install manually, copy both tarballs into your app’s versioned vendor directory and pass both paths to one npm command.

```sh
npm install ./vendor/tact-ui/2.10.1/tact-ui-tokens-2.10.1.tgz ./vendor/tact-ui/2.10.1/tact-ui-react-2.10.1.tgz
```

## Build a local release

In the tact-ui repository, install the locked dependencies with `npm ci` and run `npm run pack:local`. The packager uses the system `zip` and `unzip` commands. It writes the CLI tarball, three ZIPs, their SHA-256 files and the two individual web tarballs to `artifacts/`. The React ZIP contains this guide, the installer, release metadata and both tarballs. The Swift package and Rezly starters have their own archives.

Extract `Rezly-2.10.1.zip` outside the repository. Run `npm install` and `npm run dev` in its web directory or open `ios/Rezly.xcodeproj` in Xcode. Keep the sibling Swift package directory in place. The included README covers on-device storage and the [optional shared list](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/apps/showcase/starters/README.md#share-a-list-with-the-iphone-simulator) for two hosts or a read-only viewer.

Run `npm run test:consumer` with `zip`, `unzip` and Playwright Chromium, Firefox and WebKit available to check the extracted installer, a clean install from the consumer lockfile, TypeScript, bundle contents and rendering in plain React and Tailwind hosts.

## Install SwiftUI

To install from a ZIP instead of [using npx](#swiftui-and-the-agent-skill), use `TactUI-2.10.1.zip`. Its Swift package contains the generated tokens, TactUI sources, tests, license and Kubai notice. It has no npm, Next.js or remote package dependency. The versioned folder can live alongside earlier versions.

```sh
cd artifacts
shasum -a 256 -c TactUI-2.10.1.zip.sha256
unzip TactUI-2.10.1.zip
swift test --package-path TactUI-2.10.1
```

In Xcode, add the extracted folder as a local package. Link TactUI and, for direct token access, TactTokens. Switch the local reference to upgrade or roll back. When using a SwiftPM consumer, give the path dependency a stable package name.

```swift
.package(name: "TactUI", path: "../TactUI-2.10.1")
```

In the consuming target use `.product(name: "TactUI", package: "TactUI")`. Keep the MIT license and the Kubai notice with distributions. Use the matching `.zip.sha256` files to check the ZIPs against the recorded build. A checksum only detects changes relative to a trusted copy of that checksum.
