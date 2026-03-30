"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/common/FormField";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useCreateOrg } from "@/hooks/useOrgs";
import { slugify } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z.string().min(2, "URL Slug is required"),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function CreateOrgPage() {
  const router = useRouter();
  const createOrg = useCreateOrg();

  const { register, handleSubmit, setValue, watch, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", slug: "", description: "" },
  });

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setValue("name", name, { shouldDirty: true });
    setValue("slug", slugify(name), { shouldDirty: true });
  };

  const onSubmit = (data: FormValues) => {
    createOrg.mutate(data, {
      onSuccess: (org) => {
        toast.success("Organization created — now invite an Org Admin");
        router.push(`/admin/orgs/${org.id}/invite`);
      },
      onError: (err: unknown) => {
        toast.error(err instanceof Error ? err.message : "Failed to create");
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Create Organization</h1>
        <p className="text-sm text-muted-foreground mt-1">Add a new DMC to the RouteCraft platform.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Organization Name" required error={errors.name?.message}>
                    <Input
                      {...register("name")}
                      onChange={handleNameChange}
                      placeholder="Desert Dreams DMC"
                      className={errors.name ? "border-red-500" : ""}
                    />
                  </FormField>
                  <FormField label="URL Slug" error={errors.slug?.message} hint="Auto-generated from name. You can edit it.">
                    <Input
                      {...register("slug")}
                      placeholder="desert-dreams-dmc"
                      className={errors.slug ? "border-red-500" : ""}
                    />
                  </FormField>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    {...register("description")}
                    placeholder="Brief description of the DMC and their services..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                  <Button type="submit" disabled={!isDirty || createOrg.isPending}>
                    {createOrg.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Create Organization"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Info sidebar */}
        <div>
          <Card>
            <CardContent className="pt-6 space-y-3">
              <h3 className="text-sm font-semibold">What happens next?</h3>
              <ol className="text-sm text-muted-foreground space-y-2 list-decimal list-inside">
                <li>Organization is created with <span className="text-peach-600 font-medium">Pending Setup</span> status</li>
                <li>You&apos;ll be redirected to add an Org Admin</li>
                <li>Org Admin receives invitation email</li>
                <li>Once Org Admin logs in, status becomes <span className="text-mint-600 font-medium">Active</span></li>
              </ol>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
