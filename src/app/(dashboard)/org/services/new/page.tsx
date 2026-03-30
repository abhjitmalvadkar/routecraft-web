"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Building2, Car, MapPin, UtensilsCrossed } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { FormField } from "@/components/common/FormField";
import { useCreateService } from "@/hooks/useServices";
import { useDestinations } from "@/hooks/useDestinations";
import type { ServiceCategory } from "@/types";

const CATEGORIES: { value: ServiceCategory; label: string; icon: React.ElementType; description: string }[] = [
  { value: "HOTELS", label: "Hotels", icon: Building2, description: "Accommodation — rooms, suites, resorts" },
  { value: "TRANSFERS", label: "Transfers", icon: Car, description: "Airport pickups, inter-city transport" },
  { value: "ACTIVITIES", label: "Activities", icon: MapPin, description: "Tours, excursions, attractions" },
  { value: "MEALS", label: "Meals", icon: UtensilsCrossed, description: "Restaurants, dining experiences" },
];

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  destinationId: z.string().min(1, "Destination is required"),
  vendorRate: z.preprocess((v) => Number(v), z.number().positive("Must be positive")),
});

interface FormValues {
  name: string;
  description: string;
  destinationId: string;
  vendorRate: number;
}

export default function AddServicePage() {
  const router = useRouter();
  const [category, setCategory] = useState<ServiceCategory | null>(null);
  const createService = useCreateService();
  const { data: destinations } = useDestinations();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, setValue, formState: { errors, isDirty } } = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { name: "", description: "", destinationId: "", vendorRate: 0 },
  });

  // Step 1: Category selection
  if (!category) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Add Service</h1>
          <p className="text-sm text-muted-foreground mt-1">Select a category to get started.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CATEGORIES.map(({ value, label, icon: Icon, description }, i) => {
            const counts: Record<string, number> = {
              HOTELS: 4, TRANSFERS: 4, ACTIVITIES: 8, MEALS: 4,
            };

            return (
              <Card
                key={value}
                className="cursor-pointer hover:shadow-lg hover:border-lavender-300 hover:-translate-y-1 transition-all duration-200 group"
                onClick={() => setCategory(value)}
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 flex items-center justify-center rounded-xl bg-lavender-50 dark:bg-lavender-900/30 group-hover:bg-lavender-100 dark:group-hover:bg-lavender-900/50 transition-colors">
                      <Icon className="h-6 w-6 text-lavender-500" />
                    </div>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                      {counts[value] || 0} in catalog
                    </span>
                  </div>
                  <div>
                    <p className="text-lg font-semibold">{label}</p>
                    <p className="text-sm text-muted-foreground mt-1">{description}</p>
                  </div>
                  <div className="flex items-center text-sm text-lavender-500 font-medium group-hover:gap-2 transition-all">
                    Add {label.toLowerCase()}
                    <span className="ml-1 group-hover:translate-x-1 transition-transform">&rarr;</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // Step 2: Form
  const RATE_UNITS: Record<ServiceCategory, string> = {
    HOTELS: "PER_ROOM_NIGHT",
    TRANSFERS: "PER_VEHICLE",
    ACTIVITIES: "PER_PERSON",
    MEALS: "PER_PERSON",
  };

  const onSubmit = (data: FormValues) => {
    createService.mutate(
      {
        ...data,
        category,
        rateUnit: RATE_UNITS[category] as "PER_ROOM_NIGHT" | "PER_VEHICLE" | "PER_PERSON",
        metadata: {} as unknown as undefined,
        photos: [],
      },
      {
        onSuccess: () => {
          toast.success("Service created");
          router.push("/org/services");
        },
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed"),
      }
    );
  };

  const selectedCategory = CATEGORIES.find((c) => c.value === category);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => setCategory(null)}>
          &larr; Back
        </Button>
        <div>
          <h1 className="text-2xl font-semibold">Add {selectedCategory?.label}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{selectedCategory?.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Name" required error={errors.name?.message}>
                    <Input {...register("name")} placeholder="Service name" className={errors.name ? "border-red-500" : ""} />
                  </FormField>
                  <FormField label="Destination" required error={errors.destinationId?.message}>
                    <Select onValueChange={(v) => { if (v) setValue("destinationId", v as string, { shouldDirty: true }); }}>
                      <SelectTrigger className={errors.destinationId ? "border-red-500" : ""}>
                        <SelectValue placeholder="Select destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {destinations?.map((d) => (
                          <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>

                <FormField label="Description" required error={errors.description?.message}>
                  <Textarea {...register("description")} rows={4} placeholder="Describe the service..." className={errors.description ? "border-red-500" : ""} />
                </FormField>

                <FormField label="Vendor Rate ($)" required error={errors.vendorRate?.message}>
                  <Input type="number" step="0.01" {...register("vendorRate")} placeholder="0.00" className={`w-40 ${errors.vendorRate ? "border-red-500" : ""}`} />
                </FormField>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setCategory(null)}>Cancel</Button>
                  <Button type="submit" disabled={!isDirty || createService.isPending}>
                    {createService.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Create Service"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
              <h3 className="text-sm font-semibold text-foreground">About {selectedCategory?.label}</h3>
              {category === "HOTELS" && (
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Rate is per room per night</li>
                  <li>Always shows &quot;Subject to availability&quot;</li>
                  <li>AI prompts guests for room type and count</li>
                </ul>
              )}
              {category === "TRANSFERS" && (
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Rate is per vehicle (not per person)</li>
                  <li>Specify pickup and drop locations</li>
                  <li>AI auto-adds airport transfers when requested</li>
                </ul>
              )}
              {category === "ACTIVITIES" && (
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Rate is per person</li>
                  <li>Add inclusions, exclusions, and duration</li>
                  <li>AI distributes activities logically across days</li>
                </ul>
              )}
              {category === "MEALS" && (
                <ul className="space-y-1.5 list-disc list-inside">
                  <li>Rate is per person</li>
                  <li>Specify meal type (Breakfast/Lunch/Dinner)</li>
                  <li>Include cuisine type and location</li>
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
