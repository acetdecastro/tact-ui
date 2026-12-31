"use client";
import { GuideLink } from "./GuideLink";
import { useState } from "react";
import { ArrowRightIcon, Select } from "@tact-ui/react";
import { allComponents, slug } from "./routes";
import { Preview } from "./Preview";

const options = allComponents.map((name) => ({ label: name, value: name }));
export function Gallery() {
  const [current, setCurrent] = useState("Button");

  return (
    <div className="mb-10">
      <Preview
        name={current}
        heading={
          <Select
            aria-label="Preview component"
            value={current}
            options={options}
            onValueChange={setCurrent}
          />
        }
      />
      <GuideLink
        className="flex items-center justify-end gap-2 text-tact-label min-h-11"
        href={`/components/${slug(current)}`}
      >
        View guide <ArrowRightIcon size={16} />
      </GuideLink>
    </div>
  );
}
