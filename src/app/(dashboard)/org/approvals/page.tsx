"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { DataTable, type Column } from "@/components/common/DataTable";
import { SimplePagination } from "@/components/common/SimplePagination";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useApprovals } from "@/hooks/useQuotes";
import { formatDate, formatCurrency } from "@/lib/utils";
import type { Quote } from "@/types";

export default function ApprovalsPage() {
  const router = useRouter();
  const { data: quotes, isLoading } = useApprovals();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const allQuotes = quotes || [];
  const totalPages = Math.ceil(allQuotes.length / limit);
  const paginatedQuotes = allQuotes.slice((page - 1) * limit, page * limit);

  const columns: Column<Quote>[] = [
    { key: "name", label: "Quote", sortable: true, sortValue: (q) => q.name, render: (q) => <span className="font-medium">{q.name}</span> },
    { key: "agent", label: "Agent", sortable: true, sortValue: (q) => q.createdBy?.name || "", render: (q) => q.createdBy?.name || "—" },
    { key: "travelers", label: "Travelers", render: (q) => q.adultsCount ?? 0 },
    { key: "markup", label: "Markup", render: (q) => q.markupType === "percentage" ? `${q.markupValue}%` : "Custom" },
    { key: "total", label: "Client Total", sortable: true, sortValue: (q) => Number(q.clientTotal) || 0, render: (q) => q.clientTotal ? formatCurrency(Number(q.clientTotal)) : "—" },
    { key: "created", label: "Submitted", sortable: true, sortValue: (q) => q.createdAt, render: (q) => formatDate(q.createdAt) },
  ];

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <AlertCircle className="h-5 w-5 text-peach-500" />
        <h1 className="text-2xl font-semibold">Approval Queue</h1>
        {allQuotes.length > 0 && (
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-peach-500 text-xs text-white">
            {allQuotes.length}
          </span>
        )}
      </div>

      <DataTable
        columns={columns}
        data={paginatedQuotes}
        emptyTitle="No pending approvals"
        emptyDescription="All caught up! No quotes waiting for approval."
        onRowClick={(q) => router.push(`/org/quotes/${q.id}`)}
      />
      <SimplePagination
        page={page}
        totalPages={totalPages}
        total={allQuotes.length}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
      />
    </div>
  );
}
