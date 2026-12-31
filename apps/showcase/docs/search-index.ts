export interface Destination {
  name: string;
  href: string;
  group: string;
  aliases?: string;
}

// Group props by guide so individual prop entries don't repeat their labels and URLs.
export interface SearchData {
  pages: Destination[];
  components: { name: string; href: string; props: string[] }[];
  icons: string[];
  tokens: string[];
}

export function destinations({ pages, components, icons, tokens }: SearchData): Destination[] {
  return [
    ...pages,
    ...components.flatMap(({ name, href, props }) =>
      props.map((prop) => ({
        name: prop.includes(".") ? prop.replace(".", " · ") : `${name} · ${prop}`,
        group: "Prop",
        href: `${href}#props`,
        aliases: prop.split(".").at(-1),
      })),
    ),
    ...icons.map((name) => ({ name, group: "Icon", href: `/docs/iconography#${name}` })),
    ...tokens.map((name) => ({
      name,
      group: "Token",
      aliases: `--tact-${name.replaceAll(".", "-")}`,
      href: `/docs/design-tokens#${name}`,
    })),
  ];
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

type SearchItem = { name: string; group?: string; aliases?: string };

// Normalize once per index. Within a rank, keep the original guide order.
export function createSearch<T extends SearchItem>(items: T[]) {
  const index = items.map((item) => ({
    item,
    name: normalize(item.name),
    aliases: normalize(item.aliases ?? ""),
  }));
  const initial = items.filter(({ group }) => group !== "Prop" && group !== "Token" && group !== "Icon");
  return (query: string): T[] => {
    const term = normalize(query);
    if (!term) return initial;
    const exact: T[] = [];
    const prefix: T[] = [];
    const partial: T[] = [];
    const related: T[] = [];
    for (const { item, name, aliases } of index) {
      if (name === term) exact.push(item);
      else if (item.group === "Prop") {
        if (aliases === term) prefix.push(item);
        else if (name.includes(term)) related.push(item);
      } else if (name.startsWith(term)) prefix.push(item);
      else if (name.includes(term)) partial.push(item);
      else if (aliases.includes(term)) related.push(item);
    }
    return exact.concat(prefix, partial, related);
  };
}
