"use client";

import { useState } from "react";
import { AvatarGroup, Checkbox, Label } from "@tact-ui/react";
import { TaskProgress } from "../relay/TaskProgress";
import type { Member } from "../relay/model";
import styles from "./examples.module.css";

interface ProjectSampleProps {
  title: string;
  task: string;
  members: Member[];
  done: number;
  total: number;
}

export function ProjectSample({ title, task, members, done, total }: ProjectSampleProps) {
  const [checked, setChecked] = useState(false);
  const completed = checked ? done + 1 : done;
  return (
    <div className={styles.project}>
      <div className={styles.team}>
        <strong>{title}</strong>
        <AvatarGroup members={members} max={members.length} size="sm" />
      </div>
      <p role="status">
        {completed} of {total} tasks complete
      </p>
      <TaskProgress done={completed} total={total} />
      <Label>
        <Checkbox checked={checked} onCheckedChange={setChecked} />
        <span>{task}</span>
      </Label>
    </div>
  );
}
