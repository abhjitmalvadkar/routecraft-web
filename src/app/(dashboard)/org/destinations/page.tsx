"use client";

import { useState } from "react";
import { Plus, MapPin, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useDestinations, useCreateDestination, useUpdateDestination, useDeleteDestination } from "@/hooks/useDestinations";
import { toast } from "sonner";
import type { Destination } from "@/types";

export default function DestinationsPage() {
  const { data: destinations, isLoading } = useDestinations();
  const createDest = useCreateDestination();
  const updateDest = useUpdateDestination();
  const deleteDest = useDeleteDestination();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Destination | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Destination | null>(null);
  const [form, setForm] = useState({ name: "", country: "United Arab Emirates", description: "" });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", country: "United Arab Emirates", description: "" });
    setDialogOpen(true);
  };

  const openEdit = (d: Destination) => {
    setEditing(d);
    setForm({ name: d.name, country: d.country, description: d.description || "" });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    if (editing) {
      updateDest.mutate({ id: editing.id, data: form }, {
        onSuccess: () => { toast.success("Destination updated"); setDialogOpen(false); },
      });
    } else {
      createDest.mutate(form, {
        onSuccess: () => { toast.success("Destination created"); setDialogOpen(false); },
      });
    }
  };

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Destinations</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Destination</Button>
      </div>

      {!destinations?.length ? (
        <EmptyState icon={MapPin} title="No destinations" description="Add your first destination." actionLabel="Add Destination" onAction={openCreate} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {destinations.map((d) => (
            <Card key={d.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">{d.name}</h3>
                    <p className="text-sm text-muted-foreground">{d.country}</p>
                    {d.description && <p className="text-xs text-muted-foreground mt-1">{d.description}</p>}
                    {d._count && <p className="text-xs text-muted-foreground mt-1">{d._count.services} services</p>}
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(d)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => setDeleteTarget(d)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Destination" : "Add Destination"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Name *</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dubai" />
            </div>
            <div className="space-y-2">
              <Label>Country</Label>
              <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={createDest.isPending || updateDest.isPending}>
              {(createDest.isPending || updateDest.isPending) ? <LoadingSpinner size="sm" className="text-white" /> : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Delete Destination"
        description={`Delete "${deleteTarget?.name}"? Services linked to this destination may be affected.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) deleteDest.mutate(deleteTarget.id, {
            onSuccess: () => { toast.success("Destination deleted"); setDeleteTarget(null); },
          });
        }}
      />
    </div>
  );
}
