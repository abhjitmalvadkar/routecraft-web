"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, Car, MapPin, UtensilsCrossed, ChevronDown, ChevronUp, Trash2, RefreshCw, Plus, Clock, MapPinned, Star } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import type { ItineraryDay, ItineraryService, ServiceCategory } from "@/types";

const CATEGORY_ICONS: Record<ServiceCategory, React.ElementType> = {
  HOTELS: Building2,
  TRANSFERS: Car,
  ACTIVITIES: MapPin,
  MEALS: UtensilsCrossed,
};

const CATEGORY_COLORS: Record<ServiceCategory, { bg: string; border: string; text: string }> = {
  HOTELS: { bg: "bg-lavender-50 dark:bg-lavender-900/30", border: "border-l-lavender-400", text: "text-lavender-600" },
  TRANSFERS: { bg: "bg-mint-50 dark:bg-mint-800/30", border: "border-l-mint-400", text: "text-mint-600" },
  ACTIVITIES: { bg: "bg-peach-50 dark:bg-peach-800/30", border: "border-l-peach-400", text: "text-peach-600" },
  MEALS: { bg: "bg-red-50 dark:bg-red-700/20", border: "border-l-red-400", text: "text-red-600" },
};

interface Props {
  days: ItineraryDay[];
  editable?: boolean;
  onRemove?: (dayNumber: number, serviceIndex: number) => void;
  onModify?: (dayNumber: number, serviceIndex: number, service: ItineraryService) => void;
  onAddToDay?: (dayNumber: number) => void;
}

export function ItineraryDisplay({ days, editable = false, onRemove, onModify, onAddToDay }: Props) {
  const [activeDay, setActiveDay] = useState(1);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  if (!days || days.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No itinerary data available.
        </CardContent>
      </Card>
    );
  }

  // Summary counts
  const totalServices = days.reduce((sum, d) => sum + d.services.length, 0);
  const categoryCounts: Record<string, number> = {};
  days.forEach((d) =>
    d.services.forEach((s) => {
      categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
    })
  );

  const toggleExpand = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-card p-3 px-4">
        <Badge className="bg-lavender-500 text-white font-semibold">
          {days.length} DAY PLAN
        </Badge>
        <div className="h-4 w-px bg-border" />
        {Object.entries(categoryCounts).map(([cat, count]) => {
          const Icon = CATEGORY_ICONS[cat as ServiceCategory];
          const colors = CATEGORY_COLORS[cat as ServiceCategory];
          return (
            <span key={cat} className={cn("flex items-center gap-1.5 text-sm", colors.text)}>
              {Icon && <Icon className="h-3.5 w-3.5" />}
              <span className="font-medium">{count}</span>
              <span className="text-muted-foreground">{cat.charAt(0) + cat.slice(1).toLowerCase()}</span>
            </span>
          );
        })}
      </div>

      <div className="flex gap-6">
        {/* Day navigation — timeline style (desktop) */}
        <nav className="hidden md:flex flex-col w-44 shrink-0 sticky top-20 self-start">
          {days.map((day, i) => {
            const dateStr = day.date
              ? format(new Date(day.date), "dd MMM, EEE")
              : "";
            const isActive = activeDay === day.dayNumber;
            const isLast = i === days.length - 1;
            return (
              <div key={day.dayNumber} className="relative flex gap-3">
                {/* Timeline */}
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors",
                    isActive
                      ? "bg-lavender-500 text-white"
                      : "bg-muted text-muted-foreground"
                  )}>
                    {day.dayNumber}
                  </div>
                  {!isLast && <div className="w-px flex-1 bg-border min-h-[24px]" />}
                </div>
                {/* Label */}
                <button
                  onClick={() => setActiveDay(day.dayNumber)}
                  className={cn(
                    "text-left pb-4 pt-1 transition-colors",
                    isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <p className={cn("text-sm", isActive && "font-semibold")}>Day {day.dayNumber}</p>
                  {dateStr && <p className="text-xs">{dateStr}</p>}
                  {day.city && <p className="text-xs">{day.city}</p>}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Mobile day tabs — horizontal scroll */}
        <div className="flex md:hidden overflow-x-auto gap-2 pb-2 -mx-4 px-4 w-full">
          {days.map((day) => (
            <button
              key={day.dayNumber}
              onClick={() => setActiveDay(day.dayNumber)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-sm transition-colors",
                activeDay === day.dayNumber
                  ? "bg-lavender-500 text-white font-medium"
                  : "text-muted-foreground border border-border hover:bg-muted"
              )}
            >
              Day {day.dayNumber}
            </button>
          ))}
        </div>

        {/* Day content */}
        <div className="flex-1 space-y-4 min-w-0">
          {days
            .filter((d) => d.dayNumber === activeDay)
            .map((day) => (
              <div key={day.dayNumber} className="space-y-3">
                {/* Day header */}
                <div className="flex items-center gap-3">
                  <Badge className="bg-lavender-500 text-white">Day {day.dayNumber}</Badge>
                  {day.city && <span className="font-semibold">{day.city}</span>}
                  {day.date && (
                    <span className="text-sm text-muted-foreground">
                      {format(new Date(day.date), "dd MMM yyyy, EEEE")}
                    </span>
                  )}
                </div>

                {day.services.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-8 text-center text-muted-foreground">
                      <p>Free day — spend the day at leisure.</p>
                      {editable && onAddToDay && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => onAddToDay(day.dayNumber)}
                        >
                          <Plus className="h-4 w-4" /> Add to Day
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  day.services.map((svc, idx) => {
                    const key = `${day.dayNumber}-${idx}`;
                    const isOpen = expanded[key];
                    const Icon = CATEGORY_ICONS[svc.category];
                    const colors = CATEGORY_COLORS[svc.category];
                    const m = svc.metadata as Record<string, unknown> | undefined;

                    return (
                      <Card key={key} className={cn("border-l-4 overflow-hidden", colors.border)}>
                        <CardContent className="p-0">
                          {/* Main row */}
                          <div
                            className="flex items-start gap-4 p-4 cursor-pointer"
                            onClick={() => toggleExpand(key)}
                          >
                            {/* Category icon */}
                            <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", colors.bg)}>
                              {Icon && <Icon className="h-5 w-5" />}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-semibold text-sm">{svc.serviceName}</p>
                                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
                                    {m && typeof m.duration === "string" && (
                                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{m.duration}</span>
                                    )}
                                    {m && typeof m.pickupPoint === "string" && (
                                      <span className="flex items-center gap-1"><MapPinned className="h-3 w-3" />{m.pickupPoint}</span>
                                    )}
                                    {m && typeof m.pickupLocation === "string" && (
                                      <span className="flex items-center gap-1"><MapPinned className="h-3 w-3" />{(m.pickupLocation as string).substring(0, 40)}...</span>
                                    )}
                                    {m && typeof m.starRating === "number" && (
                                      <span className="flex items-center gap-1"><Star className="h-3 w-3" />{"★".repeat(m.starRating as number)}</span>
                                    )}
                                    {m && typeof m.cuisine === "string" && (
                                      <span>{m.cuisine as string}</span>
                                    )}
                                  </div>
                                </div>

                                {/* Price */}
                                <div className="text-right shrink-0">
                                  <p className="font-bold text-sm">{formatCurrency(svc.subtotal)}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {svc.quantity > 1 && `${svc.quantity} × `}{formatCurrency(svc.vendorRate)}
                                  </p>
                                </div>
                              </div>

                              {/* Tags row */}
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0", colors.text)}>
                                  {svc.category}
                                </Badge>
                                {svc.category === "HOTELS" && (
                                  <span className="text-[10px] text-muted-foreground italic">Subject to availability</span>
                                )}
                                {svc.notes && (
                                  <span className="text-[10px] text-peach-600">{svc.notes}</span>
                                )}
                              </div>
                            </div>

                            {/* Expand chevron */}
                            <div className="shrink-0 pt-1">
                              {isOpen ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                            </div>
                          </div>

                          {/* Expanded details */}
                          {isOpen && m && (
                            <div className="px-4 pb-4 pt-0 border-t border-border mt-0">
                              <div className="pt-3 space-y-3 text-sm">
                                {/* Detail grid */}
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                                  {typeof m.duration === "string" && (
                                    <div>
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Duration</p>
                                      <p className="text-sm mt-0.5">{m.duration}</p>
                                    </div>
                                  )}
                                  {typeof m.pickupPoint === "string" && (
                                    <div className="col-span-2">
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Pickup</p>
                                      <p className="text-sm mt-0.5">{m.pickupPoint}</p>
                                    </div>
                                  )}
                                  {typeof m.pickupLocation === "string" && (
                                    <div className="col-span-2">
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Pickup</p>
                                      <p className="text-sm mt-0.5">{m.pickupLocation as string}</p>
                                    </div>
                                  )}
                                  {typeof m.dropLocation === "string" && (
                                    <div className="col-span-2">
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Drop-off</p>
                                      <p className="text-sm mt-0.5">{m.dropLocation as string}</p>
                                    </div>
                                  )}
                                  {typeof m.vehicleType === "string" && (
                                    <div>
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Vehicle</p>
                                      <p className="text-sm mt-0.5 capitalize">{m.vehicleType as string} ({String(m.capacity)} pax)</p>
                                    </div>
                                  )}
                                  {typeof m.location === "string" && (
                                    <div className="col-span-2">
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Location</p>
                                      <p className="text-sm mt-0.5">{m.location as string}</p>
                                    </div>
                                  )}
                                  {typeof m.address === "string" && (
                                    <div className="col-span-2">
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Address</p>
                                      <p className="text-sm mt-0.5">{m.address as string}</p>
                                    </div>
                                  )}
                                  {typeof m.starRating === "number" && (
                                    <div>
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Rating</p>
                                      <p className="text-sm mt-0.5">{"★".repeat(m.starRating as number)} {m.starRating}-star</p>
                                    </div>
                                  )}
                                  {typeof m.checkInTime === "string" && (
                                    <div>
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Check-in / out</p>
                                      <p className="text-sm mt-0.5">{m.checkInTime as string} / {String(m.checkOutTime)}</p>
                                    </div>
                                  )}
                                  {typeof m.mealType === "string" && (
                                    <div>
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Meal Type</p>
                                      <p className="text-sm mt-0.5">{m.mealType as string}</p>
                                    </div>
                                  )}
                                  {typeof m.cuisine === "string" && (
                                    <div>
                                      <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70">Cuisine</p>
                                      <p className="text-sm mt-0.5">{m.cuisine as string}</p>
                                    </div>
                                  )}
                                </div>

                                {/* Amenities */}
                                {Array.isArray(m.amenities) && m.amenities.length > 0 && (
                                  <div>
                                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70 mb-1.5">Amenities</p>
                                    <div className="flex flex-wrap gap-1.5">
                                      {(m.amenities as string[]).map((a, i) => (
                                        <span key={i} className="text-xs bg-muted px-2.5 py-1 rounded-full">{a}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Meal plans */}
                                {Array.isArray(m.mealPlan) && m.mealPlan.length > 0 && (
                                  <div>
                                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70 mb-1.5">Meal Plans</p>
                                    <div className="flex gap-1.5">
                                      {(m.mealPlan as string[]).map((plan, i) => (
                                        <span key={i} className="text-xs bg-muted px-2.5 py-1 rounded-full">{plan}</span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {/* Inclusions + Exclusions side by side */}
                                {(Array.isArray(m.inclusions) || Array.isArray(m.exclusions)) && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {Array.isArray(m.inclusions) && m.inclusions.length > 0 && (
                                      <div>
                                        <p className="text-[11px] uppercase tracking-wide text-mint-600 mb-1.5">Inclusions</p>
                                        <ul className="space-y-1">
                                          {(m.inclusions as string[]).map((inc, i) => (
                                            <li key={i} className="flex items-start gap-1.5 text-sm">
                                              <span className="text-mint-500 mt-0.5">✓</span>
                                              {inc}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                    {Array.isArray(m.exclusions) && m.exclusions.length > 0 && (
                                      <div>
                                        <p className="text-[11px] uppercase tracking-wide text-red-500 mb-1.5">Exclusions</p>
                                        <ul className="space-y-1">
                                          {(m.exclusions as string[]).map((exc, i) => (
                                            <li key={i} className="flex items-start gap-1.5 text-sm text-muted-foreground">
                                              <span className="text-red-400 mt-0.5">✗</span>
                                              {exc}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Edit actions */}
                                {editable && (
                                  <div className="flex gap-2 pt-2 border-t border-border">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="text-peach-600 border-peach-200 hover:bg-peach-50"
                                      onClick={(e) => { e.stopPropagation(); onModify?.(day.dayNumber, idx, svc); }}
                                    >
                                      <RefreshCw className="h-3.5 w-3.5" /> Change
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="text-red-500 border-red-200 hover:bg-red-50"
                                      onClick={(e) => { e.stopPropagation(); onRemove?.(day.dayNumber, idx); }}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" /> Remove
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })
                )}

                {editable && day.services.length > 0 && onAddToDay && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-dashed"
                    onClick={() => onAddToDay(day.dayNumber)}
                  >
                    <Plus className="h-4 w-4" /> Add to this day
                  </Button>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
