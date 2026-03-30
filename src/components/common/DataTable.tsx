"use client";

import { useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingSpinner } from "./LoadingSpinner";
import { EmptyState } from "./EmptyState";
import { FileText } from "lucide-react";

export interface Column<T> {
  key: string;
  label: string;
  render: (item: T) => React.ReactNode;
  className?: string;
  sortable?: boolean;
  sortValue?: (item: T) => string | number;
  /** Hide this column in mobile card view */
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  onRowClick?: (item: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  isLoading,
  emptyTitle = "No data",
  emptyDescription = "Nothing to show yet.",
  onRowClick,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!data.length) {
    return (
      <EmptyState
        icon={FileText}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  const handleSort = (col: Column<T>) => {
    if (!col.sortable) return;
    if (sortKey === col.key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(col.key);
      setSortDir("asc");
    }
  };

  let sortedData = data;
  if (sortKey) {
    const col = columns.find((c) => c.key === sortKey);
    if (col?.sortValue) {
      const getValue = col.sortValue;
      sortedData = [...data].sort((a, b) => {
        const aVal = getValue(a);
        const bVal = getValue(b);
        if (typeof aVal === "number" && typeof bVal === "number") {
          return sortDir === "asc" ? aVal - bVal : bVal - aVal;
        }
        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();
        return sortDir === "asc"
          ? aStr.localeCompare(bStr)
          : bStr.localeCompare(aStr);
      });
    }
  }

  // Visible columns (exclude actions for card view)
  const cardColumns = columns.filter((c) => c.key !== "actions" && !c.hideOnMobile);
  const actionsCol = columns.find((c) => c.key === "actions");

  return (
    <>
      {/* Desktop: Table view */}
      <div className="hidden md:block overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead
                  key={col.key}
                  className={`${col.className || ""} ${col.sortable ? "cursor-pointer select-none hover:bg-muted/50" : ""}`}
                  onClick={() => handleSort(col)}
                >
                  <span className="inline-flex items-center gap-1 group/sort">
                    {col.label}
                    {col.sortable && (
                      sortKey === col.key ? (
                        sortDir === "asc" ? (
                          <ArrowUp className="h-3.5 w-3.5 text-lavender-500" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5 text-lavender-500" />
                        )
                      ) : (
                        <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground/40 opacity-0 group-hover/sort:opacity-100 transition-opacity" />
                      )
                    )}
                  </span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map((item, i) => (
              <TableRow
                key={i}
                onClick={() => onRowClick?.(item)}
                className={onRowClick ? "cursor-pointer hover:bg-muted/50" : ""}
              >
                {columns.map((col) => (
                  <TableCell key={col.key} className={col.className}>
                    {col.render(item)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile: Card view */}
      <div className="md:hidden space-y-3">
        {sortedData.map((item, i) => {
          // Use first column as the card title
          const titleCol = cardColumns[0];
          const restCols = cardColumns.slice(1);

          return (
            <Card
              key={i}
              className={onRowClick ? "cursor-pointer hover:shadow-md transition-shadow" : ""}
              onClick={() => onRowClick?.(item)}
            >
              <CardContent className="p-4 space-y-3">
                {/* Header row: title + actions */}
                <div className="flex items-center justify-between gap-3">
                  <div className="font-medium text-sm">
                    {titleCol?.render(item)}
                  </div>
                  {actionsCol && (
                    <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                      {actionsCol.render(item)}
                    </div>
                  )}
                </div>

                {/* Detail rows */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  {restCols.map((col) => (
                    <div key={col.key}>
                      <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{col.label}</p>
                      <div className="text-sm mt-0.5">{col.render(item)}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
