"use client";

import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export function SimplePagination({
  page,
  totalPages,
  total,
  limit = 10,
  onPageChange,
  onLimitChange,
}: {
  page: number;
  totalPages: number;
  total?: number;
  limit?: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}) {
  if (totalPages <= 1 && !onLimitChange) return null;

  const getPages = () => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const start = total ? (page - 1) * limit + 1 : 0;
  const end = total ? Math.min(page * limit, total) : 0;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 py-4">
      {/* Left — item count + page size */}
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        {total ? (
          <span className="whitespace-nowrap">Showing {start}–{end} of {total}</span>
        ) : (
          <span>Page {page} of {totalPages}</span>
        )}
        {onLimitChange && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs hidden sm:inline">Rows:</span>
            <Select
              value={String(limit)}
              onValueChange={(v) => { if (v) { onLimitChange(Number(v)); onPageChange(1); } }}
            >
              <SelectTrigger className="h-8 w-[70px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>{size}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Right — page controls */}
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Hide page numbers on very small screens, show on sm+ */}
          <div className="hidden sm:flex items-center gap-1">
            {getPages().map((p, i) =>
              p === "..." ? (
                <span key={`ellipsis-${i}`} className="px-1.5 text-sm text-muted-foreground">
                  ...
                </span>
              ) : (
                <Button
                  key={p}
                  variant={p === page ? "default" : "outline"}
                  size="sm"
                  className={cn("min-w-[32px]", p === page && "pointer-events-none")}
                  onClick={() => onPageChange(p)}
                >
                  {p}
                </Button>
              )
            )}
          </div>

          {/* Mobile: just show current page */}
          <span className="sm:hidden text-sm text-muted-foreground px-2">
            {page}/{totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
