import { readFileSync } from "node:fs";

const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");
const failure = (code, message) => Object.assign(new Error(message), { code });

// Exact names and public symbols win over task keywords. Keep the original
// guide order within a rank, and never search arbitrary example source.
function rank(entry, term, words) {
  const name = normalize(entry.name);
  if (name === term) return 0;
  const symbols = [entry.css, entry.file, ...(entry.exports ?? [])];
  if (symbols.some((item) => item && normalize(item) === term)) return 1;
  const aliases = (entry.aliases ?? "").split(" ").map(normalize);
  if (aliases.includes(term)) return 2;
  if (name.startsWith(term)) return 3;
  if (name.includes(term)) return 4;
  const fields = [
    name,
    ...symbols,
    ...aliases,
    entry.kind === "utility" ? "utilities" : `${entry.kind}s`,
    entry.kind,
    entry.group,
    ...(entry.description ?? "").split(" "),
    ...(entry.props ?? []).map(([prop]) => prop),
    entry.exports || entry.kind === "pattern" ? "React" : "",
  ]
    .filter(Boolean)
    .map(normalize);
  return words.every((word) => fields.some((field) => field.startsWith(word) || field === `tact${word}`))
    ? 5
    : -1;
}

export function queryCatalog(command, query = "") {
  const term = normalize(query);
  if (!["search", "show"].includes(command) || !term) {
    throw failure("USAGE", "Use search <query> or show <name>. Add --json for structured output.");
  }
  const { version, entries } = JSON.parse(
    readFileSync(new URL("./catalog.json", import.meta.url), "utf8"),
  );
  const words = query.toLowerCase().match(/[a-z0-9]+/g);
  const matches = entries
    .map((entry) => ({ entry, score: rank(entry, term, words) }))
    .filter(({ score }) => score >= 0)
    .sort((a, b) => a.score - b.score);
  if (command === "show") {
    const best = matches[0];
    if (!best || best.score > 2) {
      throw failure("NOT_FOUND", `Unknown catalog name "${query}". Search for the guide name first.`);
    }
    if (best.score === matches[1]?.score) {
      throw failure("AMBIGUOUS", `Several guides match "${query}". Use search to find an exact name.`);
    }
    return { version, ...best.entry };
  }
  const results = matches.map(({ entry: { name, kind, href, description } }) => ({
    name,
    kind,
    href,
    description,
  }));
  if (!results.length && words.length > 1) {
    // A product-specific word like "booking" can hide the useful term "date".
    const suggestions = [...new Set(words)].filter(
      (word) => word.length > 2 && entries.some((entry) => rank(entry, word, [word]) >= 0),
    );
    return { version, query, results, suggestions };
  }
  return { version, query, results };
}

export function formatCatalog(item) {
  if (item.results) {
    if (!item.results.length) {
      const hint = item.suggestions?.length
        ? ` Try searching for ${item.suggestions.join(" or ")}.`
        : "";
      return `No matches for "${item.query}".${hint}`;
    }
    return item.results
      .map(({ name, kind, description }) => [name, kind, description].filter(Boolean).join("    "))
      .join("\n");
  }
  return [
    `${item.name} (${item.kind}) · tact-ui ${item.version}`,
    item.description,
    item.exports && `import { ${item.exports.join(", ")} } from "@tact-ui/react";`,
    item.css,
    item.value && JSON.stringify(item.value, null, 2),
    item.anatomy,
    item.usage,
    item.accessibility,
    item.states,
    item.props?.map((row) => row.join("    ")).join("\n"),
    item.example?.trimEnd(),
  ]
    .filter(Boolean)
    .join("\n\n");
}

// The installed skill can query this file directly, without the CLI or npm.
if (import.meta.main) {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const [command, ...words] = args.filter((arg) => arg !== "--json");
  try {
    const result = queryCatalog(command, words.join(" "));
    console.log(json ? JSON.stringify(result) : formatCatalog(result));
  } catch ({ code, message }) {
    console.error(json ? JSON.stringify({ error: { code, message } }) : message);
    process.exitCode = 1;
  }
}
