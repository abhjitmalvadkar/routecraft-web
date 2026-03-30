"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusBadge, RoleBadge } from "@/components/common/StatusBadge";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { ItineraryDisplay } from "@/components/itinerary/ItineraryDisplay";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Quote, Role } from "@/types";

interface Props {
  quote: Quote;
  role: Role;
  actions?: React.ReactNode;
}

export function QuoteDetailView({ quote, role, actions }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{quote.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={quote.status} />
            {quote.createdBy && (
              <span className="text-sm text-muted-foreground">
                by {quote.createdBy.name}
                <RoleBadge role={quote.createdBy.role} />
              </span>
            )}
          </div>
        </div>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-6">
        {/* Itinerary — left 60% */}
        <div className="lg:col-span-3">
          <ItineraryDisplay days={quote.itinerary} editable={false} />
        </div>

        {/* Info card — right 40% */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quote Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {quote.destinations.length > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Destinations</span>
                  <span>{quote.destinations.join(", ")}</span>
                </div>
              )}
              {quote.travelStartDate && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Dates</span>
                  <span>
                    {formatDate(quote.travelStartDate)}
                    {quote.travelEndDate && ` — ${formatDate(quote.travelEndDate)}`}
                  </span>
                </div>
              )}
              {(quote.adultsCount || quote.childrenCount) && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Travelers</span>
                  <span>
                    {quote.adultsCount ?? 0} adults
                    {quote.childrenCount ? `, ${quote.childrenCount} children` : ""}
                  </span>
                </div>
              )}

              <Separator />

              {quote.vendorTotal != null && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Vendor Total</span>
                  <PriceDisplay amount={Number(quote.vendorTotal)} />
                </div>
              )}
              {quote.markupType && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Markup</span>
                  <span>
                    {quote.markupType === "percentage"
                      ? `${quote.markupValue}%`
                      : "Custom"}
                    {quote.markupValue && quote.vendorTotal && quote.markupType === "percentage" && (
                      <span className="text-muted-foreground ml-1">
                        (+{formatCurrency(Number(quote.vendorTotal) * Number(quote.markupValue) / 100)})
                      </span>
                    )}
                  </span>
                </div>
              )}
              {quote.clientTotal != null && (
                <div className="flex justify-between items-center pt-2">
                  <span className="font-semibold">Client Total</span>
                  <span className="text-xl font-bold text-lavender-500">
                    {formatCurrency(Number(quote.clientTotal))}
                  </span>
                </div>
              )}

              <Separator />

              {quote.pricingFormat && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Format</span>
                  <Badge variant="secondary">
                    {quote.pricingFormat === "full_package" ? "Full Package" : "Itemized"}
                  </Badge>
                </div>
              )}
              {quote.validUntil && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Valid Until</span>
                  <span>{formatDate(quote.validUntil)}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rework Comments */}
          {quote.reworkComments && quote.reworkComments.length > 0 && (
            <Card className="border-peach-200 dark:border-peach-800/50">
              <CardHeader>
                <CardTitle className="text-base text-peach-700 dark:text-peach-400">
                  Rework Comments
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {quote.reworkComments.map((rc, i) => (
                  <div key={i} className="rounded-lg border border-border p-3 text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">{rc.from}</span>
                      <RoleBadge role={rc.role} />
                      <span className="text-xs text-muted-foreground">
                        {formatDate(rc.timestamp)}
                      </span>
                    </div>
                    <p className="text-muted-foreground">{rc.comment}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
