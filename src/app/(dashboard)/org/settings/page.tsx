"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orgApi } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  defaultQuoteValidity: z.preprocess((v) => Number(v), z.number().min(1).max(7)),
});

interface FormValues {
  name: string;
  slug: string;
  defaultQuoteValidity: number;
}

export default function OrgSettingsPage() {
  const qc = useQueryClient();
  const { data: settings, isLoading } = useQuery({
    queryKey: ["org", "settings"],
    queryFn: () => orgApi.getSettings(),
  });

  const update = useMutation({
    mutationFn: (data: FormValues) => orgApi.updateSettings(data),
    onSuccess: () => {
      toast.success("Settings saved");
      qc.invalidateQueries({ queryKey: ["org", "settings"] });
    },
    onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed"),
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { name: "", slug: "", defaultQuoteValidity: 3 },
  });

  useEffect(() => {
    if (settings) reset(settings);
  }, [settings, reset]);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Organization Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your organization profile and defaults.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit((d) => update.mutate(d))} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Organization Name</Label>
                    <Input {...register("name")} className={errors.name ? "border-red-500" : ""} />
                  </div>
                  <div className="space-y-2">
                    <Label>URL Slug</Label>
                    <Input {...register("slug")} className={errors.slug ? "border-red-500" : ""} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Default Quote Validity (days)</Label>
                  <Input type="number" min={1} max={7} {...register("defaultQuoteValidity")} className={`w-32 ${errors.defaultQuoteValidity ? "border-red-500" : ""}`} />
                  <p className="text-xs text-muted-foreground">Applied when agents don&apos;t select a validity date. Maximum 7 days.</p>
                </div>
                <div className="pt-2">
                  <Button type="submit" disabled={!isDirty || update.isPending}>
                    {update.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Save Settings"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
              <h3 className="text-sm font-semibold text-foreground">About settings</h3>
              <ul className="space-y-1.5 list-disc list-inside">
                <li>Name and URL slug are visible to your agents</li>
                <li>Quote validity sets the default expiry for new quotes</li>
                <li>Agents can override validity up to 7 days max</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
