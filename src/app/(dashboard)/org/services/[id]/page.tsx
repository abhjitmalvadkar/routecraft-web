"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useService, useDeleteService } from "@/hooks/useServices";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";

export default function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: svc, isLoading } = useService(id);
  const deleteSvc = useDeleteService();
  const [showDelete, setShowDelete] = useState(false);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!svc) return <p>Service not found.</p>;

  const meta = svc.metadata as unknown as Record<string, unknown>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{svc.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary">{svc.category}</Badge>
            {svc.destination && <span className="text-sm text-muted-foreground">{svc.destination.name}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/org/services/${id}/edit`)}>
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button variant="outline" className="text-red-500 hover:text-red-600" onClick={() => setShowDelete(true)}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <p className="text-sm text-muted-foreground">{svc.description}</p>
              <Separator />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Vendor Rate</span>
                  <PriceDisplay amount={Number(svc.vendorRate)} rateUnit={svc.rateUnit} />
                </div>
                {svc.category === "HOTELS" && typeof meta.starRating === "number" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Star Rating</span>
                    <span>{"★".repeat(meta.starRating as number)}</span>
                  </div>
                )}
                {typeof meta.duration === "string" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Duration</span>
                    <span>{meta.duration}</span>
                  </div>
                )}
                {typeof meta.address === "string" && (
                  <div className="flex justify-between text-sm sm:col-span-2">
                    <span className="text-muted-foreground">Address</span>
                    <span>{meta.address}</span>
                  </div>
                )}
              </div>
              {svc.category === "HOTELS" && (
                <p className="text-xs italic text-muted-foreground">Subject to availability at time of booking</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {Array.isArray(meta.inclusions) && meta.inclusions.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-sm font-semibold mb-2">Inclusions</h3>
                <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                  {(meta.inclusions as string[]).map((inc, i) => <li key={i}>{inc}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}
          {Array.isArray(meta.exclusions) && meta.exclusions.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-sm font-semibold mb-2">Exclusions</h3>
                <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                  {(meta.exclusions as string[]).map((exc, i) => <li key={i}>{exc}</li>)}
                </ul>
              </CardContent>
            </Card>
          )}
          {Array.isArray(meta.amenities) && meta.amenities.length > 0 && (
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-sm font-semibold mb-2">Amenities</h3>
                <div className="flex flex-wrap gap-1.5">
                  {(meta.amenities as string[]).map((a, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{a}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        title="Delete Service"
        description={`Are you sure you want to delete "${svc.name}"?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          deleteSvc.mutate(id, {
            onSuccess: () => { toast.success("Service deleted"); router.push("/org/services"); },
          });
        }}
      />
    </div>
  );
}
