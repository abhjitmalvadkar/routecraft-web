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
import { useOrg, useUpdateOrg } from "@/hooks/useOrgs";

const schema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function EditOrgPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: org, isLoading } = useOrg(id);
  const updateOrg = useUpdateOrg();

  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", description: "" },
  });

  useEffect(() => {
    if (org) reset({ name: org.name, slug: org.slug, description: org.description || "" });
  }, [org, reset]);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  const onSubmit = (data: FormValues) => {
    updateOrg.mutate({ id, data }, {
      onSuccess: () => { toast.success("Organization updated"); router.back(); },
      onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Update failed"),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit Organization</h1>
        <p className="text-sm text-muted-foreground mt-1">Update the organization details.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                  <Label>Description</Label>
                  <Textarea {...register("description")} rows={4} />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                  <Button type="submit" disabled={!isDirty || updateOrg.isPending}>
                    {updateOrg.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Save Changes"}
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
              <p>Changing the URL slug will affect the organization&apos;s URL. User emails cannot be changed.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
