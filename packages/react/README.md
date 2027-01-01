# @tact-ui/react

React 19 components for tact-ui. The library ships ESM, types and compiled CSS. Tailwind is optional.

In a React 19 app, use Node 24, npm 11 and Git to install the matched React and token packages with the agent skill.

```sh
npx --yes github:acetdecastro/tact-ui#cli-v2.10.1 init --skill
```

Omit `--skill` for the library alone. Commit `vendor/tact-ui/2.10.1/` with your manifest and lockfile. See the [installation guide](https://github.com/acetdecastro/tact-ui/blob/v2.10.1/docs/distribution.md) for upgrades and ZIP installation.

```tsx
import "@tact-ui/react/fonts.css";
import "@tact-ui/react/styles.css";
import { Field, TextInput } from "@tact-ui/react";

export function SearchField() {
  return <Field label="Book"><TextInput type="search" clearable /></Field>;
}
```

Use the optional font stylesheet for the locally served Sunghyun Sans family. Import icons from `@tact-ui/react/icons`. Scope product preferences with `data-tact-theme="light"`, `"dark"` or `"system"` and `data-tact-density="comfortable"` or `"compact"`. Portalled surfaces inherit the nearest marked scope.

See NOTICE.md and the license shipped with the fonts.
