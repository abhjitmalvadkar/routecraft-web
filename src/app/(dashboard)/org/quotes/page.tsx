"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable, type Column } from "@/components/common/DataTable";
import { StatusBadge, RoleBadge } from "@/components/common/StatusBadge";
import { TimeFilter } from "@/components/common/TimeFilter";
import { SimplePagination } from "@/components/common/SimplePagination";
import { useOrgQuotes } from "@/hooks/useQuotes";
import { formatDate } from "@/lib/utils";
import type { Quote } from "@/types";

const STATUS_TABS = [
  { label: "All", value: "all" },
  { label: "Pending Approval", value: "PENDING_APPROVAL" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rework", value: "REWORK" },
  { label: "Sent", value: "SENT" },
];

export default function OrgQuotesPage() {
  const router = useRouter();
  const [status, setStatus] = useState("all");
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data, isLoading } = useOrgQuotes({
    status: status === "all" ? undefined : status,
    timeFilter,
    page,
    limit,
  });

  const columns: Column<Quote>[] = [
    { key: "name", label: "Quote", sortable: true, sortValue: (q) => q.name, render: (q) => <span className="font-medium">{q.name}</span> },
    { key: "createdBy", label: "Created By", sortable: true, sortValue: (q) => q.createdBy?.name || "", render: (q) => (
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{q.createdBy?.name}</span>
        {q.createdBy && <RoleBadge role={q.createdBy.role} />}
      </div>
    )},
    { key: "travelers", label: "Travelers", sortable: true, sortValue: (q) => q.adultsCount ?? 0, render: (q) => `${q.adultsCount ?? 0} adults${q.childrenCount ? `, ${q.childrenCount} children` : ""}` },
    { key: "status", label: "Status", render: (q) => <StatusBadge status={q.status} /> },
    { key: "created", label: "Date", sortable: true, sortValue: (q) => q.createdAt, render: (q) => formatDate(q.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Quotes</h1>
        <TimeFilter value={timeFilter} onChange={setTimeFilter} />
      </div>

      <Tabs value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
        <TabsList>
          {STATUS_TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <DataTable
        columns={columns}
        data={data?.items || []}
        isLoading={isLoading}
        emptyTitle="No quotes"
        emptyDescription="No quotes match the current filters."
        onRowClick={(q) => router.push(`/org/quotes/${q.id}`)}
      />
      {data && <SimplePagination page={page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={setPage} onLimitChange={setLimit} />}
    </div>
  );
}
