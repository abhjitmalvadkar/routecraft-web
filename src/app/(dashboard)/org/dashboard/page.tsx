"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, FileText, BarChart3, Package, AlertCircle, Plus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MetricBar } from "@/components/common/MetricCard";
import { DataTable, type Column } from "@/components/common/DataTable";
import { SimplePagination } from "@/components/common/SimplePagination";
import { StatusBadge, RoleBadge } from "@/components/common/StatusBadge";
import { TimeFilter } from "@/components/common/TimeFilter";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useQuery } from "@tanstack/react-query";
import { orgApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Quote, User } from "@/types";

export default function OrgDashboard() {
  const router = useRouter();
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [qPage, setQPage] = useState(1);
  const [qLimit, setQLimit] = useState(10);

  const { data, isLoading } = useQuery({
    queryKey: ["org", "dashboard", timeFilter],
    queryFn: () => orgApi.getDashboard(timeFilter),
    staleTime: 30_000,
  });

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  const quoteColumns: Column<Quote>[] = [
    { key: "name", label: "Quote", render: (q) => <span className="font-medium">{q.name}</span> },
    { key: "createdBy", label: "Created By", render: (q) => (
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{q.createdBy?.name}</span>
        {q.createdBy && <RoleBadge role={q.createdBy.role} />}
      </div>
    )},
    { key: "status", label: "Status", render: (q) => <StatusBadge status={q.status} /> },
    { key: "created", label: "Date", render: (q) => formatDate(q.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <TimeFilter value={timeFilter} onChange={setTimeFilter} />
      </div>

      {/* Approval Queue */}
      {data?.pendingApprovals && data.pendingApprovals > 0 && (
        <Card className="border-peach-200 dark:border-peach-800/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-peach-500" />
              Approval Queue
              <span className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-peach-500 text-xs text-white">
                {data.pendingApprovals}
              </span>
            </CardTitle>
            <Button variant="outline" size="sm" onClick={() => router.push("/org/approvals")}>
              View All
            </Button>
          </CardHeader>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => router.push("/org/agents/invite")}>
          <UserPlus className="h-4 w-4" /> Invite Agent
        </Button>
        <Button variant="outline" onClick={() => router.push("/org/services/new")}>
          <Package className="h-4 w-4" /> Add Service
        </Button>
        <Button onClick={() => router.push("/org/create-quote")}>
          <Plus className="h-4 w-4" /> Create Quote
        </Button>
      </div>

      {/* Recent Quotes */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Recent Quotes</h2>
        {(() => {
          const allQuotes = data?.recentQuotes || [];
          const totalPages = Math.ceil(allQuotes.length / qLimit);
          const paged = allQuotes.slice((qPage - 1) * qLimit, qPage * qLimit);
          return (
            <>
              <DataTable
                columns={quoteColumns}
                data={paged}
                emptyTitle="No quotes yet"
                emptyDescription="Quotes created by your agents will appear here."
                onRowClick={(q) => router.push(`/org/quotes/${q.id}`)}
              />
              <SimplePagination page={qPage} totalPages={totalPages} total={allQuotes.length} limit={qLimit} onPageChange={setQPage} onLimitChange={setQLimit} />
            </>
          );
        })()}
      </div>
    </div>
  );
}
