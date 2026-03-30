"use client";

import { useState } from "react";
import { Calendar as CalendarIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const PRESETS = [
  { label: "This Week", value: "This Week" },
  { label: "This Month", value: "This Month" },
  { label: "This Quarter", value: "This Quarter" },
  { label: "All Time", value: "All Time" },
];

const DEFAULT_VALUE = "All Time";

export function TimeFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const isCustom = value.startsWith("custom:");
  const isActive = value !== DEFAULT_VALUE;

  const displayLabel = isCustom
    ? (() => {
        const [, fromStr, toStr] = value.split(":");
        if (fromStr && toStr) return `${format(new Date(fromStr), "MMM d")} — ${format(new Date(toStr), "MMM d")}`;
        return "Custom Range";
      })()
    : PRESETS.find((p) => p.value === value)?.label || value;

  const handlePreset = (preset: string) => {
    onChange(preset);
    setDateRange({});
    setOpen(false);
  };

  const handleApplyCustom = () => {
    if (dateRange.from && dateRange.to) {
      onChange(`custom:${format(dateRange.from, "yyyy-MM-dd")}:${format(dateRange.to, "yyyy-MM-dd")}`);
      setOpen(false);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(DEFAULT_VALUE);
    setDateRange({});
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn(
        "inline-flex h-10 items-center gap-2 rounded-lg border border-input bg-transparent px-3 text-sm whitespace-nowrap transition-colors hover:bg-muted",
        "dark:bg-input/30 dark:hover:bg-input/50",
        isCustom ? "w-full sm:w-auto sm:min-w-[160px]" : "w-full sm:w-[160px]"
      )}>
        <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
        <span className="flex-1 text-left truncate">{displayLabel}</span>
        <svg className="h-4 w-4 text-muted-foreground shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <div className="flex">
          {/* Presets */}
          <div className="border-r border-border p-2 space-y-0.5">
            {PRESETS.map((preset) => (
              <button
                key={preset.value}
                onClick={() => handlePreset(preset.value)}
                className={cn(
                  "block w-full rounded-md px-3 py-2 text-left text-sm transition-colors",
                  value === preset.value
                    ? "bg-lavender-50 text-lavender-700 font-medium dark:bg-lavender-900/30 dark:text-lavender-300"
                    : "hover:bg-muted text-muted-foreground"
                )}
              >
                {preset.label}
              </button>
            ))}
            <div className="h-px bg-border my-1" />
            <button
              className={cn(
                "block w-full rounded-md px-3 py-2 text-left text-sm transition-colors",
                isCustom
                  ? "bg-lavender-50 text-lavender-700 font-medium dark:bg-lavender-900/30 dark:text-lavender-300"
                  : "hover:bg-muted text-muted-foreground"
              )}
              onClick={() => setDateRange({})}
            >
              Custom Range
            </button>
          </div>

          {/* Calendar */}
          <div className="p-3">
            <Calendar
              mode="range"
              selected={dateRange.from && dateRange.to ? { from: dateRange.from, to: dateRange.to } : undefined}
              onSelect={(range) => {
                if (range) setDateRange({ from: range.from, to: range.to });
              }}
              numberOfMonths={1}
            />
            <div className="flex justify-end gap-2 pt-2 border-t border-border mt-2">
              <Button variant="outline" size="sm" onClick={() => { setDateRange({}); setOpen(false); }}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleApplyCustom} disabled={!dateRange.from || !dateRange.to}>
                Apply
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
