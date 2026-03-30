"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Plus, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAgentMarkup, useUpdateAgentMarkup } from "@/hooks/useAgents";
import { toast } from "sonner";

interface MarkupRow {
  percentage: number;
  flagged: boolean;
}

export default function AgentMarkupPage() {
  const { id } = useParams<{ id: string }>();
  const { data: config, isLoading } = useAgentMarkup(id);
  const updateMarkup = useUpdateAgentMarkup();
  const [rows, setRows] = useState<MarkupRow[]>([]);

  useEffect(() => {
    if (config?.options) {
      setRows(config.options.map((o) => ({ percentage: o.percentage, flagged: o.flagged })));
    }
  }, [config]);

  const addRow = () => setRows([...rows, { percentage: 0, flagged: false }]);
  const removeRow = (idx: number) => setRows(rows.filter((_, i) => i !== idx));
  const updateRow = (idx: number, field: keyof MarkupRow, value: number | boolean) => {
    setRows(rows.map((r, i) => (i === idx ? { ...r, [field]: value } : r)));
  };

  const handleSave = () => {
    const valid = rows.filter((r) => r.percentage > 0);
    if (!valid.length) { toast.error("Add at least one markup option"); return; }
    updateMarkup.mutate({ id, options: valid }, {
      onSuccess: () => toast.success("Markup configuration saved"),
      onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed"),
    });
  };

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Markup Configuration</h1>
        <p className="text-sm text-muted-foreground mt-1">Control which markup percentages this agent can use.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="pt-6 space-y-3">
              {rows.map((row, idx) => (
                <div key={idx} className="flex items-center gap-4 rounded-lg border border-border p-4">
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      type="number"
                      min={1}
                      value={row.percentage}
                      onChange={(e) => updateRow(idx, "percentage", Number(e.target.value))}
                      className="w-24"
                    />
                    <span className="text-sm font-medium">%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`flag-${idx}`} className="text-sm text-muted-foreground">
                      Requires approval
                    </Label>
                    <Switch
                      id={`flag-${idx}`}
                      checked={row.flagged}
                      onCheckedChange={(v) => updateRow(idx, "flagged", v)}
                    />
                  </div>
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-red-500 hover:text-red-600" onClick={() => removeRow(idx)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <Button variant="outline" size="sm" onClick={addRow} className="w-full border-dashed">
                <Plus className="h-4 w-4" /> Add Markup Option
              </Button>

              {/* Custom — permanent */}
              <div className="flex items-center gap-4 rounded-lg border border-border p-4 bg-muted/50">
                <span className="flex-1 font-medium text-sm">Custom</span>
                <Badge variant="secondary" className="text-xs">Always requires approval</Badge>
              </div>

              <div className="pt-2">
                <Button onClick={handleSave} disabled={updateMarkup.isPending}>
                  {updateMarkup.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Save Configuration"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
              <h3 className="text-sm font-semibold text-foreground">How it works</h3>
              <ul className="space-y-1.5 list-disc list-inside">
                <li><strong>Unflagged</strong> — agent can send quote directly</li>
                <li><strong>Flagged</strong> — quote goes to your approval queue</li>
                <li><strong>Custom</strong> — agent sets own price, always needs approval</li>
              </ul>
              <p className="pt-2">Changes only affect <strong>new quotes</strong>. Existing quotes are not affected.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
