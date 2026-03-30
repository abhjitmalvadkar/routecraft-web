"use client";

import { useParams, useRouter } from "next/navigation";
import { FileText, Send, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetricBar } from "@/components/common/MetricCard";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAgent } from "@/hooks/useAgents";
import { formatDate } from "@/lib/utils";
import type { Quote } from "@/types";

export default function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useAgent(id);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!data) return <p>Agent not found.</p>;

  const { agent, quotes, stats } = data;

  const columns: Column<Quote>[] = [
    { key: "name", label: "Quote", render: (q) => <span className="font-medium">{q.name}</span> },
    { key: "status", label: "Status", render: (q) => <StatusBadge status={q.status} /> },
    { key: "created", label: "Date", render: (q) => formatDate(q.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{agent.name}</h1>
          <p className="text-sm text-muted-foreground">{agent.email}</p>
        </div>
        <Button variant="outline" onClick={() => router.push(`/org/agents/${id}/markup`)}>Markup Config</Button>
      </div>

      <DataTable
        columns={columns}
        data={quotes}
        emptyTitle="No quotes"
        emptyDescription="This agent hasn't created any quotes yet."
        onRowClick={(q) => router.push(`/org/quotes/${q.id}`)}
      />
    </div>
  );
}
