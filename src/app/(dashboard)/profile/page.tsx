"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Mail, Building2, Shield, Lock, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormField } from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAuthStore } from "@/stores/authStore";
import { ROLE_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" ") || "",
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const { firstName, lastName } = splitName(user?.name || "");

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName,
      lastName,
      phone: user?.phone || "",
    },
  });

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const onSubmit = async (data: FormValues) => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    updateUser({ name: `${data.firstName} ${data.lastName}`.trim(), phone: data.phone });
    setSaving(false);
    toast.success("Profile updated");
  };

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex items-center gap-5">
        <Avatar className="h-20 w-20">
          <AvatarFallback className="bg-lavender-100 text-lavender-700 text-2xl font-semibold dark:bg-lavender-900 dark:text-lavender-300">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-semibold">{user.name}</h1>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <Badge variant="secondary" className="mt-1">
            {ROLE_LABELS[user.role]}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Left — Edit Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <h2 className="text-base font-semibold mb-4">Personal Information</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="First Name" required error={errors.firstName?.message}>
                    <Input
                      {...register("firstName")}
                      className={errors.firstName ? "border-red-500" : ""}
                    />
                  </FormField>
                  <FormField label="Last Name" required error={errors.lastName?.message}>
                    <Input
                      {...register("lastName")}
                      className={errors.lastName ? "border-red-500" : ""}
                    />
                  </FormField>
                </div>

                <div className="space-y-2">
                  <Label>Phone (optional)</Label>
                  <Input {...register("phone")} placeholder="+971 50 123 4567" />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    Email
                  </Label>
                  <Input value={user.email} disabled className="bg-muted" />
                  <p className="text-xs text-muted-foreground">
                    Email cannot be changed once set.
                  </p>
                </div>

                <div className="pt-2">
                  <Button type="submit" disabled={!isDirty || saving}>
                    {saving ? (
                      <LoadingSpinner size="sm" className="text-white" />
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right — Account Info */}
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <h2 className="text-base font-semibold">Account</h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Shield className="h-4 w-4" />
                    Role
                  </div>
                  <Badge variant="secondary">{ROLE_LABELS[user.role]}</Badge>
                </div>

                {user.orgId && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      Organization
                    </div>
                    <span className="text-sm font-medium">
                      {user.organization?.name || "—"}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Joined
                  </div>
                  <span className="text-sm">{formatDate(user.createdAt)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <h2 className="text-base font-semibold">Security</h2>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Lock className="h-4 w-4" />
                  Password
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/change-password")}
                >
                  Change
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
