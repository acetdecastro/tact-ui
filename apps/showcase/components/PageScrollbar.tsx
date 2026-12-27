"use client";
import { useEffect } from "react";
import { scrollbarRef } from "@tact-ui/react";

export function PageScrollbar() {
  useEffect(() => scrollbarRef(document.documentElement), []);
  return null;
}
