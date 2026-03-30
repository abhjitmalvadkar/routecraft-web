"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Copy, Check, UserPlus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { FormField } from "@/components/common/FormField";
import { useCreateOrgAdmin } from "@/hooks/useOrgs";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
});

type FormValues = z.infer<typeof schema>;

export default function AddOrgAdminPage() {
  const { id: orgId } = useParams<{ id: string }>();
  const router = useRouter();
  const createAdmin = useCreateOrgAdmin();
  const [result, setResult] = useState<{ email: string; tempPassword: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "" },
  });

  const onSubmit = (data: FormValues) => {
    createAdmin.mutate({ orgId, data }, {
      onSuccess: (res) => {
        setResult({ email: res.user.email, tempPassword: res.tempPassword });
        toast.success("Org Admin created");
      },
      onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed"),
    });
  };

  const copyCredentials = () => {
    if (!result) return;
    navigator.clipboard.writeText(`Email: ${result.email}\nPassword: ${result.tempPassword}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (result) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Org Admin Created</h1>
          <p className="text-sm text-muted-foreground mt-1">An invitation email has been sent.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="pt-6 space-y-5">
                <p className="text-sm text-muted-foreground">
                  Share these temporary credentials with the Org Admin. They will be asked to change their password on first login.
                </p>
                <div className="rounded-lg border border-border p-5 bg-muted/50 font-mono text-sm space-y-2">
                  <p><span className="text-muted-foreground">Email:</span> {result.email}</p>
                  <p><span className="text-muted-foreground">Password:</span> {result.tempPassword}</p>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={copyCredentials}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied" : "Copy Credentials"}
                  </Button>
                  <Button onClick={() => router.push(`/admin/orgs/${orgId}`)}>Go to Organization</Button>
                </div>
              </CardContent>
            </Card>
          </div>
          <div>
            <Card>
              <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
                <h3 className="text-sm font-semibold text-foreground">What&apos;s next?</h3>
                <p>The organization status will change from <span className="text-peach-600 font-medium">Pending Setup</span> to <span className="text-mint-600 font-medium">Active</span> once the Org Admin logs in.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Add Org Admin</h1>
        <p className="text-sm text-muted-foreground mt-1">Invite an administrator for this organization.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Full Name" required error={errors.name?.message}>
                    <Input {...register("name")} placeholder="Ahmed Al Rashid" className={errors.name ? "border-red-500" : ""} />
                  </FormField>
                  <FormField label="Email" required error={errors.email?.message}>
                    <Input {...register("email")} type="email" placeholder="admin@dmc.com" className={errors.email ? "border-red-500" : ""} />
                  </FormField>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                  <Button type="submit" disabled={!isDirty || createAdmin.isPending}>
                    {createAdmin.isPending ? <LoadingSpinner size="sm" className="text-white" /> : (
                      <><UserPlus className="h-4 w-4" /> Create Org Admin</>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
              <h3 className="text-sm font-semibold text-foreground">About Org Admins</h3>
              <ul className="space-y-1.5 list-disc list-inside">
                <li>Each organization has one Org Admin</li>
                <li>They manage services, rates, and agents</li>
                <li>A temporary password will be generated</li>
                <li>An invitation email will be sent</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
