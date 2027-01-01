# Install tact-ui with npx

Use Node.js 24, npm 11 and Git. Run one of the install commands from your app’s root. npx downloads the [`cli-v2.10.1` installer](https://github.com/acetdecastro/tact-ui/tree/cli-v2.10.1) directly from GitHub. You can skip cloning and building the repository. Keep the `cli-` prefix in the tag. The unscoped npm name `tact-ui` belongs to a different project.

Both `init` commands include the project skill and offline catalog when you pass `--skill`. Omit that flag for the library alone. Append `--dry-run --json` to preview changes.

The [source release](https://github.com/acetdecastro/tact-ui/releases/tag/v2.10.1) is tagged `v2.10.1`. Use `cli-v2.10.1` with npx to run the packaged installer. To check what npx resolved, run the following command and expect `2.10.1`.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 --version
```

If an older skill is installed, [move it aside before upgrading](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/MIGRATION.md#moving-from-2100-to-2101). Keep the previous vendor directory for rollback.

## React

Run alongside the package manifest and lockfile in an app with React 19 and React DOM 19.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --skill
```

The web installer verifies both embedded archives and runs your package manager. It detects npm, pnpm, Yarn and Bun lockfiles and defaults to npm. The clean consumer tests use npm. Public dependencies such as Base UI require registry access or a populated cache. Keep `vendor/tact-ui/2.10.1/` in source control with your updated manifest and lockfile. Allow the two vendored files if your project ignores `*.tgz`.

The CLI leaves app source intact. Import the styles once in your entry module or Next.js root layout. Omit the first import if the product supplies its own font.

```tsx
import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
```

## SwiftUI

From the iOS app directory, install the Swift 6 package for iOS 16 or newer.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --platform swift --skill
```

Add `Vendor/TactUI-2.10.1` as a local package in Xcode. Link the `TactUI` product and add `TactTokens` if you use tokens directly. The CLI leaves Xcode project settings intact. Commit the package with its license and notice. On macOS, check the installed package with Swift Package Manager.

```sh
swift test --package-path Vendor/TactUI-2.10.1
```

## Agent skill

If your React or SwiftUI project already uses tact-ui, install the skill on its own. This leaves app dependencies unchanged.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 skill install
```

The project skill lives in `.agents/skills/tact-ui/`. To make it available across projects for the current Codex user, use the global option. It writes to `$CODEX_HOME/skills/tact-ui/`, defaulting to `~/.codex/skills/tact-ui/`.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 skill install --global
```

Start a new agent session in the project and try this request.

> Use $tact-ui to add a required display name to the profile editor. Keep the draft on failure, focus the missing field and announce a successful save.

The installed skill contains its own catalog and helper. These examples use the project skill and work offline. For a global install, use the global skill directory in place of `.agents/skills/tact-ui`.

```sh
node .agents/skills/tact-ui/scripts/catalog.mjs show DateField
node .agents/skills/tact-ui/scripts/catalog.mjs show "Conflicting edits"
node .agents/skills/tact-ui/scripts/catalog.mjs show Installation
node .agents/skills/tact-ui/scripts/catalog.mjs search "swift forms" --json
node .agents/skills/tact-ui/scripts/catalog.mjs show FormsSample
node .agents/skills/tact-ui/scripts/catalog.mjs show ProductSample
```

## Explore before installing

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 search "date" --json
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 show DateField
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 show "Sign in and setup"
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 show "Conflicting edits"
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 show color.focus
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 show TactButton
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 show ProductSample
```

Search by component, export, alias, prop, pattern, token or platform. Use a result’s exact name with `show` to get its details and available source. The catalog reflects the bundled release. Check the installed library version before using examples from a newer archive.

The **Conflicting edits** pattern shows how to compare a draft with the latest revision before retrying a save. To try two clients against a local service, download `Rezly-2.10.1.zip` from the [release](https://github.com/acetdecastro/tact-ui/releases/tag/v2.10.1) and follow the [shared waitlist walkthrough](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/apps/showcase/starters/README.md#share-a-list-with-the-iphone-simulator). The starter apps are a separate download.

- `--json` returns one object on stdout. Search returns `version`, `query` and `results`, with shorter search suggestions for unmatched phrases. A lookup includes `name`, `kind` and the available guide fields, including `example` for components, patterns and SwiftUI samples.
- CLI failures exit with a nonzero status. With `--json`, stderr contains an `error` object with `code` and `message`. Examples include `NOT_FOUND`, `AMBIGUOUS`, `INVALID_PROJECT` and `CONFLICT`.
- For project setup, `--cwd "/path/to/app"` selects an existing directory. `--dry-run` checks local destinations and lists planned changes without writing to the project or invoking its package manager. npx may populate its own cache.
- Repeating an install keeps matching skill and Swift sources. If local edits or different archives occupy the destination, inspect them and move the old copy aside before retrying. For an upgrade, use a new versioned archive and keep the previous one for rollback.

## Use a local CLI archive

Download `tact-ui-cli-2.10.1.tgz` and its matching checksum from the [2.10.1 release](https://github.com/acetdecastro/tact-ui/releases/tag/v2.10.1). To build them locally, run `npm ci` and `npm run pack:local` in a tact-ui checkout. From the directory containing both files, verify the archive and save its absolute path.

```sh
shasum -a 256 -c tact-ui-cli-2.10.1.tgz.sha256
CLI="file:$PWD/tact-ui-cli-2.10.1.tgz"
npx --yes --offline "$CLI" --help
```

In the same shell, change to your app directory. Replace `github:acetdecastro/tact-ui#cli-v2.10.1` in any command above with `"$CLI"`. Keep the `file:` prefix. The CLI has no runtime npm dependencies. For an offline React install, your package manager also needs the public dependencies in its cache.
