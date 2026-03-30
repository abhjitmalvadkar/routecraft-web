"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useService, useUpdateService } from "@/hooks/useServices";

const schema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  vendorRate: z.preprocess((v) => Number(v), z.number().positive()),
});

interface FormValues {
  name: string;
  description: string;
  vendorRate: number;
}

export default function EditServicePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: svc, isLoading } = useService(id);
  const updateSvc = useUpdateService();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { name: "", description: "", vendorRate: 0 },
  });

  useEffect(() => {
    if (svc) reset({ name: svc.name, description: svc.description, vendorRate: Number(svc.vendorRate) } as FormValues);
  }, [svc, reset]);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  const onSubmit = (data: FormValues) => {
    updateSvc.mutate({ id, data }, {
      onSuccess: () => { toast.success("Service updated"); router.back(); },
      onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Update failed"),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit Service</h1>
        <p className="text-sm text-muted-foreground mt-1">Update the service details and vendor rate.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input {...register("name")} className={errors.name ? "border-red-500" : ""} />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea {...register("description")} rows={4} className={errors.description ? "border-red-500" : ""} />
                </div>
                <div className="space-y-2">
                  <Label>Vendor Rate ($)</Label>
                  <Input type="number" step="0.01" {...register("vendorRate")} className={`w-40 ${errors.vendorRate ? "border-red-500" : ""}`} />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                  <Button type="submit" disabled={!isDirty || updateSvc.isPending}>
                    {updateSvc.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Save Changes"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
              <h3 className="text-sm font-semibold text-foreground">Note</h3>
              <p>Changing the vendor rate only affects new quotes. Existing quotes retain the rate at the time of creation.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
