"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { TimeFilter } from "@/components/common/TimeFilter";
import { SimplePagination } from "@/components/common/SimplePagination";
import { useAgentQuotes } from "@/hooks/useQuotes";
import { formatDate } from "@/lib/utils";
import type { Quote } from "@/types";

const STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Draft", value: "DRAFT" },
  { label: "Pending", value: "PENDING_APPROVAL" },
  { label: "Approved", value: "APPROVED" },
  { label: "Sent", value: "SENT" },
  { label: "Rework", value: "REWORK" },
];

export default function AgentQuotesPage() {
  const router = useRouter();
  const [status, setStatus] = useState("all");
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data, isLoading } = useAgentQuotes({
    status: status === "all" ? undefined : status,
    timeFilter,
    page,
    limit,
  });

  const columns: Column<Quote>[] = [
    { key: "name", label: "Quote", sortable: true, sortValue: (q) => q.name, render: (q) => <span className="font-medium">{q.name}</span> },
    { key: "destinations", label: "Destinations", render: (q) => q.destinations.join(", ") || "—" },
    { key: "travelers", label: "Travelers", sortable: true, sortValue: (q) => q.adultsCount ?? 0, render: (q) => q.adultsCount ?? 0 },
    { key: "status", label: "Status", render: (q) => <StatusBadge status={q.status} /> },
    { key: "created", label: "Date", sortable: true, sortValue: (q) => q.createdAt, render: (q) => formatDate(q.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Quotes</h1>
        <TimeFilter value={timeFilter} onChange={setTimeFilter} />
      </div>

      <Tabs value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
        <TabsList className="w-full sm:w-auto overflow-x-auto">
          {STATUS_TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={data?.items || []}
        isLoading={isLoading}
        emptyTitle="No quotes"
        emptyDescription="Create your first quote to get started."
        onRowClick={(q) => router.push(`/agent/quotes/${q.id}`)}
      />
      {data && <SimplePagination page={page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={setPage} onLimitChange={setLimit} />}
    </div>
  );
}
