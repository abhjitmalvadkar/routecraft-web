"use client";

import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { RoleBadge } from "@/components/common/StatusBadge";
import { ItineraryDisplay } from "@/components/itinerary/ItineraryDisplay";
import { useAgentQuote, useUpdateItinerary } from "@/hooks/useQuotes";
import { formatDate, formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { useState } from "react";
import type { ItineraryDay } from "@/types";

export default function EditQuotePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: quote, isLoading } = useAgentQuote(id);
  const updateItinerary = useUpdateItinerary();
  const [days, setDays] = useState<ItineraryDay[] | null>(null);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!quote) return <p>Quote not found.</p>;

  const currentDays = days || quote.itinerary;

  const handleRemove = (dayNumber: number, serviceIndex: number) => {
    const updated = currentDays.map((d) =>
      d.dayNumber === dayNumber
        ? { ...d, services: d.services.filter((_, i) => i !== serviceIndex) }
        : d
    );
    setDays(updated);
  };

  const handleProceed = () => {
    updateItinerary.mutate(
      { id, itinerary: currentDays },
      {
        onSuccess: () => router.push(`/agent/quotes/${id}/pricing`),
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed"),
      }
    );
  };

  const vendorTotal = currentDays.reduce(
    (sum, d) => sum + d.services.reduce((s, svc) => s + svc.subtotal, 0),
    0
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Edit Quote — {quote.name}</h1>

      {/* Rework comments */}
      {quote.reworkComments.length > 0 && (
        <Card className="border-peach-200 dark:border-peach-800/50">
          <CardHeader>
            <CardTitle className="text-base text-peach-700 dark:text-peach-400">Rework Comments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {quote.reworkComments.map((rc, i) => (
              <div key={i} className="text-sm">
                <span className="font-medium">{rc.from}</span>{" "}
                <RoleBadge role={rc.role} />
                <span className="text-xs text-muted-foreground ml-2">{formatDate(rc.timestamp)}</span>
                <p className="text-muted-foreground mt-0.5">{rc.comment}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <ItineraryDisplay days={currentDays} editable onRemove={handleRemove} />

      {/* Bottom bar */}
      <div className="sticky bottom-0 bg-card border-t border-border p-4 -mx-4 md:-mx-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="text-sm">
          <span className="text-muted-foreground">Vendor Total: </span>
          <span className="font-semibold text-lg">{formatCurrency(vendorTotal)}</span>
        </div>
        <Button onClick={handleProceed} disabled={updateItinerary.isPending}>
          {updateItinerary.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Proceed to Pricing →"}
        </Button>
      </div>
    </div>
  );
}
