"use client";

import { scrollbarRef } from "@tact-ui/react";
import { useEffect } from "react";

export function DocumentScrollbar() {
  useEffect(() => scrollbarRef(document.documentElement), []);
  return null;
}
