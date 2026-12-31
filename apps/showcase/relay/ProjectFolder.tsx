import { CheckIcon } from "@tact-ui/react";
import { RelayMark } from "./RelayMark";
import "./folder.css";

export function ProjectFolder({ open, empty }: { open?: boolean; empty?: boolean }) {
  return (
    <div className="relay-folder" aria-hidden="true" data-open={open} data-empty={empty}>
      <div className="relay-paper" />
      <div className="relay-list">
        <span>{!empty && <CheckIcon />}</span>
        <span>{!empty && <CheckIcon />}</span>
        <span />
      </div>
      <div className="relay-cover">
        <RelayMark />
      </div>
    </div>
  );
}
