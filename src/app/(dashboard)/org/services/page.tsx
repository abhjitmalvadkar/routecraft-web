"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Building2, Car, MapPin, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchInput } from "@/components/common/SearchInput";
import { SimplePagination } from "@/components/common/SimplePagination";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { useServices } from "@/hooks/useServices";
import { useDestinations } from "@/hooks/useDestinations";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Service } from "@/types";

const CATEGORY_ICON_MAP: Record<string, React.ElementType> = {
  HOTELS: Building2, TRANSFERS: Car, ACTIVITIES: MapPin, MEALS: UtensilsCrossed,
};

export default function ServicesPage() {
  const router = useRouter();
  const [category, setCategory] = useState("all");
  const [destinationId, setDestinationId] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data: destinations } = useDestinations();
  const { data, isLoading } = useServices({
    category: category === "all" ? undefined : category,
    destinationId: destinationId === "all" ? undefined : destinationId,
    search: search || undefined,
    page,
    limit,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Services</h1>
        <Button onClick={() => router.push("/org/services/new")}>
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      {/* Category tabs */}
      <Tabs value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="HOTELS">Hotels</TabsTrigger>
          <TabsTrigger value="TRANSFERS">Transfers</TabsTrigger>
          <TabsTrigger value="ACTIVITIES">Activities</TabsTrigger>
          <TabsTrigger value="MEALS">Meals</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search services..." />
        </div>
        <Select value={destinationId} onValueChange={(v) => { setDestinationId(v ?? "all"); setPage(1); }}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Destination" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Destinations</SelectItem>
            {destinations?.map((d) => (
              <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : !data?.items.length ? (
        <EmptyState
          icon={MapPin}
          title="No services"
          description="Add your first service to get started."
          actionLabel="Add Service"
          onAction={() => router.push("/org/services/new")}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.items.map((svc: Service) => {
              const Icon = CATEGORY_ICON_MAP[svc.category];
              return (
                <Card
                  key={svc.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => router.push(`/org/services/${svc.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-lavender-50 dark:bg-lavender-900/30">
                        {Icon && <Icon className="h-5 w-5 text-lavender-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm truncate">{svc.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">{svc.category}</Badge>
                          {svc.destination && (
                            <span className="text-xs text-muted-foreground">{svc.destination.name}</span>
                          )}
                        </div>
                        <div className="mt-2">
                          <PriceDisplay amount={Number(svc.vendorRate)} rateUnit={svc.rateUnit} className="text-sm" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <SimplePagination page={page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={setPage} onLimitChange={setLimit} />
        </>
      )}
    </div>
  );
}
