"use client";
import type { ComponentType } from "react";
import * as core from "./examples";
import * as forms from "./form-examples";
import * as overlays from "./overlay-examples";
import { guides } from "./registry";
import type { Guide } from "./guides";

export const components: Record<string, Guide & { Preview: ComponentType }> = Object.fromEntries(
  Object.entries({ ...core, ...forms, ...overlays }).map(([key, Preview]) => {
    const name = key.replace(/Example$/, "");
    return [name, { ...guides[name], Preview }];
  }),
);
