"use client";
import { useState } from "react";
import {
  TableSortHead,
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@tact-ui/react";

export function TableExample() {
  const [column, setColumn] = useState("paid");
  const [ascending, setAscending] = useState(false);
  function sort(next: string) {
    setColumn(next);
    setAscending(next !== column || !ascending);
  }
  const direction = ascending ? "ascending" : "descending";
  const rows = [
    { name: "Forma", paid: 48000 },
    { name: "Northline", paid: 36000 },
    { name: "Atlas", paid: 42000 },
  ].sort(
    (a, b) =>
      (ascending ? 1 : -1) * (column === "paid" ? a.paid - b.paid : a.name.localeCompare(b.name)),
  );
  return (
    <TableContainer aria-label="Payment history">
      <Table stickyHeader aria-label="Recent payments in pesos">
        <TableHeader>
          <TableRow>
            <TableSortHead
              direction={column === "name" ? direction : undefined}
              onSort={() => sort("name")}
            >
              Customer
            </TableSortHead>
            <TableSortHead
              align="end"
              direction={column === "paid" ? direction : undefined}
              onSort={() => sort("paid")}
            >
              Paid
            </TableSortHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell align="end">₱{row.paid.toLocaleString("en-PH")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
