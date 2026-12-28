"use client";
import { useState } from "react";
import {
  DataTable,
  DataTableRow,
  TableHeader,
  TableHead,
  TableBody,
  TableCell,
  Button,
  Stack,
} from "@tact-ui/react";

export function DataTableExample() {
  const [width, setWidth] = useState(58);
  const [swap, setSwap] = useState(false);
  const [pin, setPin] = useState(false);
  return (
    <Stack>
      <Button size="sm" variant="secondary" disabled={pin} onClick={() => setSwap(!swap)}>
        Swap columns
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setPin(!pin)}>
        {pin ? "Unpin title" : "Pin title"}
      </Button>
      <DataTable
        aria-label="Books"
        columns={["Title", "Minutes"]}
        order={swap ? ["Minutes", "Title"] : []}
        pinned={pin ? "Title" : undefined}
        onColumnResize={(column, delta) =>
          setWidth((previous) =>
            Math.max(40, Math.min(70, previous + (column === "Title" ? delta : -delta))),
          )
        }
      >
        <TableHeader>
          <DataTableRow>
            <TableHead style={{ width: `${width}%` }}>Title</TableHead>
            <TableHead align="end">Minutes</TableHead>
          </DataTableRow>
        </TableHeader>
        <TableBody>
          <DataTableRow>
            <TableCell>Sea Glass</TableCell>
            <TableCell align="end">24</TableCell>
          </DataTableRow>
        </TableBody>
      </DataTable>
    </Stack>
  );
}
