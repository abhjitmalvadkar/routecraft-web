import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  className?: string;
}

export function MetricCard({ label, value, icon: Icon, className }: MetricCardProps) {
  return (
    <div className={cn(
      "flex items-center gap-3 rounded-lg border border-border bg-card p-4",
      className
    )}>
      {Icon && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lavender-50 dark:bg-lavender-900/30">
          <Icon className="h-4 w-4 text-lavender-500" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground truncate">{label}</p>
        <p className="text-xl font-semibold leading-tight">{value}</p>
      </div>
    </div>
  );
}

export function MetricBar({ metrics }: { metrics: { label: string; value: string | number; icon?: LucideIcon }[] }) {
  return (
    <div className="flex flex-wrap gap-4 sm:gap-6 rounded-lg border border-border bg-card px-4 sm:px-6 py-3 sm:py-4">
      {metrics.map((m, i) => (
        <div key={i} className="flex items-center gap-2">
          {m.icon && (
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-md bg-lavender-50 dark:bg-lavender-900/30">
              <m.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-lavender-500" />
            </div>
          )}
          <div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{m.label}</p>
            <p className="text-base sm:text-lg font-semibold leading-tight">{m.value}</p>
          </div>
          {i < metrics.length - 1 && (
            <div className="ml-2 sm:ml-4 h-8 w-px bg-border hidden sm:block" />
          )}
        </div>
      ))}
    </div>
  );
}
