"use client";

import { useState, useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { agentApi } from "@/lib/api";
import { useAgentQuote, useSetAgentPricing } from "@/hooks/useQuotes";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { addDays, format } from "date-fns";

export default function PricingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: quote, isLoading } = useAgentQuote(id);
  const { data: markupConfig } = useQuery({
    queryKey: ["agent", "markup"],
    queryFn: () => agentApi.getMarkup(),
  });
  const setPricing = useSetAgentPricing();

  const [selectedMarkup, setSelectedMarkup] = useState<string>("");
  const [customTotal, setCustomTotal] = useState<number>(0);
  const [pricingFormat, setPricingFormat] = useState("full_package");
  const [validityDays, setValidityDays] = useState(3);

  const vendorTotal = Number(quote?.vendorTotal ?? 0);

  const markupOptions = useMemo(() => {
    const opts = (markupConfig?.options || []).map((o) => ({
      label: `${o.percentage}%`,
      value: String(o.percentage),
      flagged: o.flagged,
    }));
    opts.push({ label: "Custom", value: "custom", flagged: true });
    return opts;
  }, [markupConfig]);

  const isCustom = selectedMarkup === "custom";
  const selectedOption = markupOptions.find((o) => o.value === selectedMarkup);
  const isFlagged = selectedOption?.flagged ?? false;

  const clientTotal = isCustom
    ? customTotal
    : vendorTotal * (1 + Number(selectedMarkup || 0) / 100);

  const markupAmount = clientTotal - vendorTotal;

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!quote) return <p>Quote not found.</p>;

  const handleSubmit = () => {
    if (!selectedMarkup) { toast.error("Select a markup option"); return; }
    const validUntil = format(addDays(new Date(), validityDays), "yyyy-MM-dd");
    setPricing.mutate(
      {
        id,
        data: {
          markupType: isCustom ? "custom" : "percentage",
          markupValue: isCustom ? customTotal : Number(selectedMarkup),
          pricingFormat,
          validUntil,
        },
      },
      {
        onSuccess: (updated) => {
          if (updated.status === "PENDING_APPROVAL") {
            toast.info("Quote submitted for approval");
            router.push(`/agent/quotes/${id}`);
          } else {
            router.push(`/agent/quotes/${id}/send`);
          }
        },
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed"),
      }
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pricing</h1>
        <p className="text-sm text-muted-foreground mt-1">{quote.name}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Left — Markup + Format + Validity */}
        <div className="lg:col-span-2 space-y-4">
          {/* Markup Selection */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <h2 className="text-base font-semibold">Markup Selection</h2>
              <RadioGroup value={selectedMarkup} onValueChange={setSelectedMarkup} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {markupOptions.map((opt) => (
                  <div key={opt.value} className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer hover:border-lavender-200 transition-colors"
                    onClick={() => setSelectedMarkup(opt.value)}>
                    <RadioGroupItem value={opt.value} id={`markup-${opt.value}`} />
                    <Label htmlFor={`markup-${opt.value}`} className="flex-1 cursor-pointer">
                      {opt.label}
                    </Label>
                    {opt.flagged && (
                      <Badge variant="outline" className="text-xs text-peach-600 border-peach-300">
                        Needs Approval
                      </Badge>
                    )}
                  </div>
                ))}
              </RadioGroup>

              {isCustom && (
                <div className="space-y-2">
                  <Label>Custom Client Total ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={customTotal || ""}
                    onChange={(e) => setCustomTotal(Number(e.target.value))}
                    className="w-48"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Format (left) + Client Preview & Validity (right) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Left — Output Format */}
            <Card>
              <CardContent className="pt-6 space-y-3">
                <h2 className="text-base font-semibold">Output Format</h2>
                <RadioGroup value={pricingFormat} onValueChange={setPricingFormat} className="space-y-2">
                  <div className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer" onClick={() => setPricingFormat("full_package")}>
                    <RadioGroupItem value="full_package" id="fmt-full" />
                    <Label htmlFor="fmt-full" className="cursor-pointer">
                      <span className="font-medium text-sm">Full Package</span>
                      <p className="text-xs text-muted-foreground">One grand total</p>
                    </Label>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg border border-border p-3 cursor-pointer" onClick={() => setPricingFormat("itemized")}>
                    <RadioGroupItem value="itemized" id="fmt-item" />
                    <Label htmlFor="fmt-item" className="cursor-pointer">
                      <span className="font-medium text-sm">Itemized</span>
                      <p className="text-xs text-muted-foreground">Breakdown by category</p>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Right — Client Preview + Validity */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                {/* Client Preview */}
                <div>
                  <h2 className="text-base font-semibold">Client Preview</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">No vendor rates or markup shown.</p>
                </div>

                {selectedMarkup ? (
                  <div className="rounded-lg bg-muted/30 p-4">
                    {pricingFormat === "full_package" ? (
                      <div className="text-center py-1">
                        <p className="text-sm text-muted-foreground">{quote.name}</p>
                        <p className="text-2xl font-bold text-lavender-500 mt-1">{formatCurrency(clientTotal)}</p>
                        <p className="text-xs text-muted-foreground mt-1">All-inclusive package</p>
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {(() => {
                          const catTotals: Record<string, number> = {};
                          quote.itinerary.forEach((day) =>
                            day.services.forEach((svc) => {
                              const markup = isCustom ? 0 : Number(selectedMarkup) / 100;
                              catTotals[svc.category] = (catTotals[svc.category] || 0) + svc.subtotal * (1 + markup);
                            })
                          );
                          return Object.entries(catTotals).map(([cat, total]) => (
                            <div key={cat} className="flex justify-between text-sm py-1 border-b border-border/50 last:border-0">
                              <span className="text-muted-foreground">{cat.charAt(0) + cat.slice(1).toLowerCase()}</span>
                              <span className="font-medium">{formatCurrency(total)}</span>
                            </div>
                          ));
                        })()}
                        <Separator />
                        <div className="flex justify-between text-sm font-semibold pt-1">
                          <span>Total</span>
                          <span className="text-lavender-500">{formatCurrency(clientTotal)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-lg bg-muted/30 p-4 text-center text-sm text-muted-foreground">
                    Select a markup to see preview
                  </div>
                )}

                <Separator />

                {/* Quote Validity */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold">Quote Validity</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Valid until: {format(addDays(new Date(), validityDays), "MMM dd, yyyy")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      max={7}
                      value={validityDays}
                      onChange={(e) => setValidityDays(Math.min(7, Math.max(1, Number(e.target.value))))}
                      className="w-16 text-center"
                    />
                    <span className="text-sm text-muted-foreground">days</span>
                  </div>
                </div>

                <Separator />

                {/* Submit */}
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="outline" onClick={() => router.back()}>Back</Button>
                  <Button onClick={handleSubmit} disabled={setPricing.isPending}>
                    {setPricing.isPending ? (
                      <LoadingSpinner size="sm" className="text-white" />
                    ) : isFlagged ? (
                      "Submit for Approval"
                    ) : (
                      "Continue to Send"
                    )}
                  </Button>
                  {isFlagged && (
                    <span className="flex items-center gap-1.5 text-xs text-peach-600">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Needs Org Admin approval.
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right — Price Summary (sticky) */}
        <div>
          <div className="lg:sticky lg:top-20 space-y-4">
            <Card>
              <CardContent className="pt-6 space-y-3">
                <h2 className="text-base font-semibold">Price Summary</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Services</span>
                    <span>{quote.itinerary.reduce((s, d) => s + d.services.length, 0)} items across {quote.itinerary.length} days</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vendor Total</span>
                    <span className="font-medium">{formatCurrency(vendorTotal)}</span>
                  </div>
                  {selectedMarkup && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Markup</span>
                      <span>
                        {isCustom ? "Custom" : `${selectedMarkup}%`}
                        {markupAmount > 0 && (
                          <span className="text-muted-foreground ml-1">(+{formatCurrency(markupAmount)})</span>
                        )}
                      </span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between items-center pt-1">
                    <span className="font-semibold">Client Total</span>
                    <span className="text-2xl font-bold text-lavender-500">
                      {selectedMarkup ? formatCurrency(clientTotal) : "—"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
                <h3 className="text-sm font-semibold text-foreground">What the client sees</h3>
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Final price only — no vendor rates</li>
                  <li>No markup percentage shown</li>
                  <li>Full Package: one total price</li>
                  <li>Itemized: prices by category</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
