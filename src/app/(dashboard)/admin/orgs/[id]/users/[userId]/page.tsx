"use client";

import { useParams, useRouter } from "next/navigation";
import { FileText, Send, Clock, BarChart3 } from "lucide-react";
import { MetricBar } from "@/components/common/MetricCard";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge, RoleBadge } from "@/components/common/StatusBadge";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useUserDashboard } from "@/hooks/useOrgs";
import { formatDate } from "@/lib/utils";
import type { Quote } from "@/types";

export default function UserDashboardPage() {
  const { id: orgId, userId } = useParams<{ id: string; userId: string }>();
  const router = useRouter();
  const { data, isLoading } = useUserDashboard(orgId, userId);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!data) return <p>User not found.</p>;

  const { user, stats, quotes } = data;

  const columns: Column<Quote>[] = [
    { key: "name", label: "Quote", render: (q) => <span className="font-medium">{q.name}</span> },
    { key: "status", label: "Status", render: (q) => <StatusBadge status={q.status} /> },
    { key: "destinations", label: "Destinations", render: (q) => q.destinations.join(", ") },
    { key: "created", label: "Created", render: (q) => formatDate(q.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{user.name}</h1>
        <div className="flex items-center gap-2 mt-1">
          <RoleBadge role={user.role} />
          <span className="text-sm text-muted-foreground">{user.email}</span>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={quotes}
        emptyTitle="No quotes"
        emptyDescription="This user hasn't created any quotes yet."
        onRowClick={(q) => router.push(`/admin/orgs/${orgId}/quotes/${q.id}`)}
      />
    </div>
  );
}
