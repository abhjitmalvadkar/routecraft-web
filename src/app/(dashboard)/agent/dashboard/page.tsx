"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Send, Clock, BarChart3, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetricBar } from "@/components/common/MetricCard";
import { DataTable, type Column } from "@/components/common/DataTable";
import { SimplePagination } from "@/components/common/SimplePagination";
import { StatusBadge } from "@/components/common/StatusBadge";
import { TimeFilter } from "@/components/common/TimeFilter";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useQuery } from "@tanstack/react-query";
import { agentApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Quote } from "@/types";

export default function AgentDashboard() {
  const router = useRouter();
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [qPage, setQPage] = useState(1);
  const [qLimit, setQLimit] = useState(10);

  const { data, isLoading } = useQuery({
    queryKey: ["agent", "dashboard", timeFilter],
    queryFn: () => agentApi.getDashboard(timeFilter),
    staleTime: 30_000,
  });

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  const columns: Column<Quote>[] = [
    { key: "name", label: "Quote", render: (q) => <span className="font-medium">{q.name}</span> },
    { key: "status", label: "Status", render: (q) => <StatusBadge status={q.status} /> },
    { key: "created", label: "Date", render: (q) => formatDate(q.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <div className="flex items-center gap-3">
          <TimeFilter value={timeFilter} onChange={setTimeFilter} />
          <Button onClick={() => router.push("/agent/create-quote")}>
            <PlusCircle className="h-4 w-4" /> Create Quote
          </Button>
        </div>
      </div>

      {/* Recent quotes */}
      <div>
        <h2 className="text-lg font-semibold mb-3">My Quotes</h2>
        {(() => {
          const allQuotes = data?.recentQuotes || [];
          const totalPages = Math.ceil(allQuotes.length / qLimit);
          const paged = allQuotes.slice((qPage - 1) * qLimit, qPage * qLimit);
          return (
            <>
              <DataTable
                columns={columns}
                data={paged}
                emptyTitle="No quotes yet"
                emptyDescription="Create your first quote using AI."
                onRowClick={(q) => router.push(`/agent/quotes/${q.id}`)}
              />
              <SimplePagination page={qPage} totalPages={totalPages} total={allQuotes.length} limit={qLimit} onPageChange={setQPage} onLimitChange={setQLimit} />
            </>
          );
        })()}
      </div>
    </div>
  );
}
