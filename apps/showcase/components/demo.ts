"use client";
import { createDemoStore, useDemoState } from "./demo-storage";
export type Product = "folio" | "ledger" | "relay";
export type Options = {
  mode: "normal" | "slow" | "fail";
  next: "default" | "success" | "warning" | "error";
  latency: string;
  offline: boolean;
  sandbox: boolean;
  previewLoads: boolean;
};
export const normal: Options = {
  mode: "normal",
  next: "default",
  latency: "500",
  offline: false,
  sandbox: false,
  previewLoads: true,
};
function config(product: Product) {
  return createDemoStore("sessionStorage", `tact.demo.${product}`, normal, (raw) => {
    const value = raw as Partial<Options> | null;
    return {
      mode: value?.mode === "slow" || value?.mode === "fail" ? value.mode : normal.mode,
      next:
        value?.next === "error" || value?.next === "warning" || value?.next === "success"
          ? value.next
          : normal.next,
      latency: value?.latency === "1500" || value?.latency === "3000" ? value.latency : normal.latency,
      offline: value?.offline === true,
      sandbox: value?.sandbox === true,
      previewLoads: value?.previewLoads !== false,
    };
  });
}
export const configs = { folio: config("folio"), ledger: config("ledger"), relay: config("relay") };
export function useDemo(product: Product) {
  return useDemoState(configs[product])[0];
}
const cleaners = new Map<Product, Set<() => void>>();
export function sandboxStore<T>(product: Product, name: string, empty: T, decode: (data: unknown) => T) {
  const store = createDemoStore("sessionStorage", `tact.sandbox.${name}`, empty, decode);
  if (!cleaners.has(product)) cleaners.set(product, new Set());
  cleaners.get(product)?.add(store.clear);
  return store;
}
export function resetDemo(product: Product, next = normal) {
  window.dispatchEvent(new Event(`tact-cancel-${product}`));
  configs[product].write(next);
  for (const clear of cleaners.get(product) ?? []) clear();
  // A different route may own a sandbox store that has not mounted here.
  try {
    for (const key of Object.keys(sessionStorage))
      if (key.startsWith(`tact.sandbox.${product}.`)) sessionStorage.removeItem(key);
  } catch {
    /* Current-tab fallback stores were cleared above. */
  }
}

// Reserve the one-shot outcome synchronously before scheduling a write.
export function reserveSave(product: Product) {
  const store = configs[product];
  const options = store.snapshot();
  if (!options.offline && options.mode !== "fail" && options.next !== "default")
    store.write({ ...options, next: "default" });
  return options;
}
