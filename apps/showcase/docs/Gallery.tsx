"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRightIcon, Select } from "@tact-ui/react";
import { allComponents, slug } from "./routes";
import { components } from "./Components";

const options = allComponents.map((name) => ({ label: name, value: name }));
export function Gallery() {
  const [current, setCurrent] = useState("Button");
  const { Preview } = components[current];
  return (
    <div className="mb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select
          aria-label="Preview component"
          value={current}
          options={options}
          onValueChange={setCurrent}
        />
        <Link
          className="flex items-center gap-2 text-tact-label min-h-11"
          href={`/components/${slug(current)}`}
        >
          View guide <ArrowRightIcon size={16} />
        </Link>
      </div>
      <div className="guide-preview">
        <Preview />
      </div>
    </div>
  );
}
