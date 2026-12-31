import { ArrowUpRightIcon, Metric } from "@tact-ui/react";
import Link from "next/link";

export function MetricLink({ href, label, value }: { href: string; label: string; value: number }) {
  return (
    <Link href={href}>
      <Metric
        label={label}
        value={
          <>
            {value}
            <ArrowUpRightIcon size={16} />
          </>
        }
      />
    </Link>
  );
}
