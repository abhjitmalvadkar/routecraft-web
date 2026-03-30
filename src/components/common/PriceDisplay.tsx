import { formatCurrency } from "@/lib/utils";
import { RATE_UNIT_LABELS } from "@/lib/constants";

export function PriceDisplay({
  amount,
  rateUnit,
  className,
}: {
  amount: number;
  rateUnit?: string;
  className?: string;
}) {
  return (
    <span className={className}>
      <span className="font-semibold">{formatCurrency(amount)}</span>
      {rateUnit && (
        <span className="text-xs text-muted-foreground ml-1">
          {RATE_UNIT_LABELS[rateUnit] || rateUnit}
        </span>
      )}
    </span>
  );
}
