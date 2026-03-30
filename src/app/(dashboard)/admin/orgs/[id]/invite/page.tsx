"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Copy, Check, UserPlus, Shield, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { FormField } from "@/components/common/FormField";
import { useCreateOrgAdmin } from "@/hooks/useOrgs";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
});

type FormValues = z.infer<typeof schema>;

export default function InviteUserPage() {
  const { id: orgId } = useParams<{ id: string }>();
  const router = useRouter();
  const createUser = useCreateOrgAdmin(); // reuse same API — backend differentiates by role param
  const [role, setRole] = useState<"ORG_ADMIN" | "AGENT">("AGENT");
  const [result, setResult] = useState<{ email: string; tempPassword: string; role: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "" },
  });

  const onSubmit = (data: FormValues) => {
    createUser.mutate({ orgId, data }, {
      onSuccess: (res) => {
        setResult({ email: res.user.email, tempPassword: res.tempPassword, role });
        toast.success(`${role === "ORG_ADMIN" ? "Org Admin" : "Agent"} invited`);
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

  // Success state
  if (result) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">User Invited</h1>
          <p className="text-sm text-muted-foreground mt-1">An invitation email has been sent.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="pt-6 space-y-5">
                <p className="text-sm text-muted-foreground">
                  Share these temporary credentials. They will be asked to change their password on first login.
                </p>
                <div className="rounded-lg border border-border p-5 bg-muted/50 font-mono text-sm space-y-2">
                  <p><span className="text-muted-foreground">Role:</span> {result.role === "ORG_ADMIN" ? "Org Admin" : "Agent"}</p>
                  <p><span className="text-muted-foreground">Email:</span> {result.email}</p>
                  <p><span className="text-muted-foreground">Password:</span> {result.tempPassword}</p>
                </div>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={copyCredentials}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied" : "Copy Credentials"}
                  </Button>
                  <Button variant="outline" onClick={() => { setResult(null); setCopied(false); }}>
                    Invite Another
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
                {result.role === "ORG_ADMIN" ? (
                  <p>The org status will change to <span className="text-mint-600 font-medium">Active</span> once the Org Admin logs in and sets up their account.</p>
                ) : (
                  <p>The agent can start creating quotes once they log in. Remember to configure their markup options.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Form state
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Invite User</h1>
        <p className="text-sm text-muted-foreground mt-1">Add a new user to this organization.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Role selection */}
                <div className="space-y-2">
                  <Label>Role *</Label>
                  <RadioGroup
                    value={role}
                    onValueChange={(v) => setRole(v as "ORG_ADMIN" | "AGENT")}
                    className="grid grid-cols-2 gap-3"
                  >
                    <div
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors",
                        role === "ORG_ADMIN"
                          ? "border-lavender-400 bg-lavender-50 dark:bg-lavender-900/30"
                          : "border-border hover:border-lavender-200"
                      )}
                      onClick={() => setRole("ORG_ADMIN")}
                    >
                      <RadioGroupItem value="ORG_ADMIN" id="role-admin" />
                      <div>
                        <Label htmlFor="role-admin" className="cursor-pointer font-medium flex items-center gap-2">
                          <Shield className="h-4 w-4 text-lavender-500" /> Org Admin
                        </Label>
                        <p className="text-xs text-muted-foreground mt-0.5">Manages services, agents, and approvals</p>
                      </div>
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors",
                        role === "AGENT"
                          ? "border-lavender-400 bg-lavender-50 dark:bg-lavender-900/30"
                          : "border-border hover:border-lavender-200"
                      )}
                      onClick={() => setRole("AGENT")}
                    >
                      <RadioGroupItem value="AGENT" id="role-agent" />
                      <div>
                        <Label htmlFor="role-agent" className="cursor-pointer font-medium flex items-center gap-2">
                          <Users className="h-4 w-4 text-lavender-500" /> Agent
                        </Label>
                        <p className="text-xs text-muted-foreground mt-0.5">Creates quotes using AI</p>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Full Name" required error={errors.name?.message}>
                    <Input {...register("name")} placeholder="Enter full name" className={errors.name ? "border-red-500" : ""} />
                  </FormField>
                  <FormField label="Email" required error={errors.email?.message}>
                    <Input {...register("email")} type="email" placeholder="user@dmc.com" className={errors.email ? "border-red-500" : ""} />
                  </FormField>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                  <Button type="submit" disabled={!isDirty || createUser.isPending}>
                    {createUser.isPending ? <LoadingSpinner size="sm" className="text-white" /> : (
                      <><UserPlus className="h-4 w-4" /> Invite {role === "ORG_ADMIN" ? "Org Admin" : "Agent"}</>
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
              <h3 className="text-sm font-semibold text-foreground">About roles</h3>
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-foreground">Org Admin</p>
                  <ul className="mt-1 space-y-0.5 list-disc list-inside text-xs">
                    <li>One per organization (in POC)</li>
                    <li>Manages services, rates, agents</li>
                    <li>Approves flagged quotes</li>
                    <li>Can create quotes directly</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-foreground">Agent</p>
                  <ul className="mt-1 space-y-0.5 list-disc list-inside text-xs">
                    <li>Creates quotes using AI</li>
                    <li>Sees vendor rates</li>
                    <li>Selects markup from configured options</li>
                    <li>Sends quotes to clients</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
