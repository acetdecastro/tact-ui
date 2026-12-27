# @tact-ui/react

React 19 components for tact-ui. Install the matched token and React packages using the [release bundle](https://github.com/acetdecastro/tact-ui/blob/main/docs/distribution.md). The library ships ESM, types and compiled CSS. Tailwind is optional.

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
