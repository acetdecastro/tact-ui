# Install tact-ui with npx

Use Node 24 and npm 11. In the tact-ui checkout, run `npm ci` and `npm run pack:local`. Keep `artifacts/tact-ui-cli-2.4.0.tgz` and its matching checksum. From the artifacts directory, verify the file and save its absolute path before switching projects.

```sh
shasum -a 256 -c tact-ui-cli-2.4.0.tgz.sha256
CLI="file:$PWD/tact-ui-cli-2.4.0.tgz"
npx --yes "$CLI" --help
```

Keep the `file:` prefix. The unscoped npm name `tact-ui` belongs to a different project. This archive includes the web and Swift packages, examples and an agent skill. It has no runtime npm dependencies.

## React

Run these commands in a React 19 and React DOM 19 app alongside its package manifest and lockfile. Use the same shell so `$CLI` still points to the archive.

```sh
npx --yes "$CLI" init --skill --dry-run --json
npx --yes "$CLI" init --skill
```

Omit `--skill` to install the library alone. The web installer verifies both embedded archives and runs your package manager. It detects npm, pnpm, Yarn and Bun lockfiles and defaults to npm. The clean consumer tests use npm. Public dependencies such as Base UI require registry access or a populated cache. Keep `vendor/tact-ui/2.4.0/` in source control with your updated manifest and lockfile. Allow the two vendored files if your project ignores `*.tgz`.

The CLI leaves app source intact. Import the styles once in your entry module or Next.js root layout. Omit the first import if the product supplies its own font.

```tsx
import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
```

## SwiftUI

From the iOS app directory, install the Swift 6 package for iOS 16 or newer.

```sh
npx --yes --offline "$CLI" init --platform swift --skill
swift test --package-path Vendor/TactUI-2.4.0
```

Add `Vendor/TactUI-2.4.0` as a local package in Xcode. Link the `TactUI` product and add `TactTokens` if you use tokens directly. The CLI leaves Xcode project settings intact. Keep the license and notice alongside the sources.

## Agent skill

For a project that already uses tact-ui, install the skill on its own.

```sh
npx --yes --offline "$CLI" skill install
```

The project skill lives in `.agents/skills/tact-ui/`. To install it for the current Codex user instead, pass `--global`. This writes to `$CODEX_HOME/skills/tact-ui/`, defaulting to `~/.codex/skills/tact-ui/`. Start a new agent session in the project and try this request.

> Use $tact-ui to add a required display name to the profile editor. Keep the draft on failure, focus the missing field and announce a successful save.

The installed skill contains its own catalog and helper. Agents can look up examples without npx, network access, a running showcase or the tact-ui checkout.

```sh
node .agents/skills/tact-ui/scripts/catalog.mjs search "swift forms" --json
node .agents/skills/tact-ui/scripts/catalog.mjs show FormsSample
```

## Explore before installing

```sh
npx --yes --offline "$CLI" search "date" --json
npx --yes --offline "$CLI" show DateField
npx --yes --offline "$CLI" show "Sign in and setup"
npx --yes --offline "$CLI" show color.focus
npx --yes --offline "$CLI" show TactButton
```

Search by component, export, alias, prop, pattern, token or platform. Use a result’s exact name with `show` to get its details and available source. The catalog reflects the bundled release. Check the installed library version before using examples from a newer archive.

- `--json` returns one object on stdout. Search returns `version`, `query` and `results`, with shorter search suggestions for unmatched phrases. A lookup includes `name`, `kind` and the available guide fields, including `example` for components, patterns and SwiftUI samples.
- CLI failures exit with a nonzero status. With `--json`, stderr contains an `error` object with `code` and `message`. Examples include `NOT_FOUND`, `AMBIGUOUS`, `INVALID_PROJECT` and `CONFLICT`.
- For project setup, `--cwd "/path/to/app"` selects an existing directory. `--dry-run` checks local destinations and lists planned changes without writing to the project or invoking its package manager. npx may populate its own cache.
- Repeating an install keeps matching skill and Swift sources. If local edits or different archives occupy the destination, inspect them and move the old copy aside before retrying. For an upgrade, use a new versioned archive and keep the previous one for rollback.
