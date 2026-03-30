"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, MoreHorizontal, Pencil, Pause, Play, Trash2, Filter, X, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable, type Column } from "@/components/common/DataTable";
import { SearchInput } from "@/components/common/SearchInput";
import { TimeFilter } from "@/components/common/TimeFilter";
import { OrgStatusBadge, getOrgStatus } from "@/components/common/StatusBadge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { SimplePagination } from "@/components/common/SimplePagination";
import { useOrgs, useUpdateOrgStatus, useDeleteOrg } from "@/hooks/useOrgs";
import { formatDate } from "@/lib/utils";
import { toast } from "sonner";
import type { Organization } from "@/types";

export default function AdminDashboard() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null);

  const { data: orgsData, isLoading } = useOrgs({ page, limit, search, timeFilter });
  const updateStatus = useUpdateOrgStatus();
  const deleteOrg = useDeleteOrg();

  const handleSuspendToggle = (org: Organization) => {
    updateStatus.mutate(
      { id: org.id, isActive: !org.isActive },
      { onSuccess: () => toast.success(org.isActive ? "Organization suspended" : "Organization reactivated") }
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteOrg.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Organization deleted");
        setDeleteTarget(null);
      },
    });
  };

  // Client-side status filtering + re-pagination for mock data
  // (In production, status filter will be sent to backend)
  const allOrgs = orgsData?.items || [];
  const statusFiltered = statusFilter === "All Status"
    ? allOrgs
    : allOrgs.filter((o) => {
        const s = getOrgStatus(o);
        if (statusFilter === "Active") return s === "active";
        if (statusFilter === "Pending Setup") return s === "pending";
        if (statusFilter === "Suspended") return s === "suspended";
        return true;
      });
  const filteredOrgs = statusFiltered;
  const filteredTotal = statusFilter === "All Status" ? (orgsData?.total ?? 0) : statusFiltered.length;
  const filteredTotalPages = statusFilter === "All Status" ? (orgsData?.totalPages ?? 1) : 1;

  const columns: Column<Organization>[] = [
    {
      key: "name",
      label: "Organization",
      sortable: true,
      sortValue: (o) => o.name,
      render: (o) => <span className="font-medium">{o.name}</span>,
    },
    {
      key: "status",
      label: "Status",
      render: (o) => <OrgStatusBadge status={getOrgStatus(o)} />,
    },
    {
      key: "admin",
      label: "Org Admin",
      sortable: true,
      sortValue: (o) => o.orgAdmin?.name || "",
      render: (o) => o.orgAdmin?.name || "—",
    },
    {
      key: "agents",
      label: "Agents",
      sortable: true,
      sortValue: (o) => o._count?.users ?? 0,
      render: (o) => o._count?.users ?? 0,
    },
    {
      key: "quotes",
      label: "Quotes",
      sortable: true,
      sortValue: (o) => o._count?.quotes ?? 0,
      render: (o) => o._count?.quotes ?? 0,
    },
    {
      key: "created",
      label: "Created",
      sortable: true,
      sortValue: (o) => o.createdAt,
      render: (o) => formatDate(o.createdAt),
    },
    {
      key: "actions",
      label: "",
      className: "w-10",
      render: (o) => {
        const status = getOrgStatus(o);
        return (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {status === "pending" && (
                <DropdownMenuItem onClick={() => toast.success(`Reminder sent to ${o.orgAdmin?.email || "org admin"}`)}>
                  <Mail className="h-4 w-4" />
                  Send Reminder
                </DropdownMenuItem>
              )}
              {status === "active" && (
                <>
                  <DropdownMenuItem onClick={() => router.push(`/admin/orgs/${o.id}/edit`)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSuspendToggle(o)}>
                    <Pause className="h-4 w-4" />
                    Suspend
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setDeleteTarget(o)} className="text-red-500 focus:text-red-500">
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
              {status === "suspended" && (
                <>
                  <DropdownMenuItem onClick={() => router.push(`/admin/orgs/${o.id}/edit`)}>
                    <Pencil className="h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSuspendToggle(o)}>
                    <Play className="h-4 w-4" />
                    Reactivate
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setDeleteTarget(o)} className="text-red-500 focus:text-red-500">
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Organizations</h1>
        <Button onClick={() => router.push("/admin/orgs/new")} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" /> Create Organization
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder="Search organizations..." />
        </div>
        <div className="flex gap-3">
        <div className="relative flex-1 sm:flex-none">
          <Select value={statusFilter} onValueChange={(v) => { if (v) { setStatusFilter(v); setPage(1); } }}>
            <SelectTrigger className="w-full sm:w-[170px]">
              <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Status">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Pending Setup">Pending Setup</SelectItem>
              <SelectItem value="Suspended">Suspended</SelectItem>
            </SelectContent>
          </Select>
          {statusFilter !== "All Status" && (
            <button
              onClick={(e) => { e.stopPropagation(); setStatusFilter("All Status"); setPage(1); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-lavender-500 hover:bg-lavender-600 transition-colors z-10"
            >
              <X className="h-3 w-3 text-white" />
            </button>
          )}
        </div>
        <div className="relative flex-1 sm:flex-none">
          <TimeFilter value={timeFilter} onChange={setTimeFilter} />
          {timeFilter !== "All Time" && (
            <button
              onClick={(e) => { e.stopPropagation(); setTimeFilter("All Time"); setPage(1); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-lavender-500 hover:bg-lavender-600 transition-colors z-10"
            >
              <X className="h-3 w-3 text-white" />
            </button>
          )}
        </div>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredOrgs}
        isLoading={isLoading}
        emptyTitle="No organizations"
        emptyDescription="Create your first organization to get started."
        onRowClick={(o) => router.push(`/admin/orgs/${o.id}`)}
      />
      {orgsData && (
        <SimplePagination page={page} totalPages={filteredTotalPages} total={filteredTotal} limit={orgsData.limit} onPageChange={setPage} onLimitChange={setLimit} />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Delete Organization"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? All data will be lost.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
      />
    </div>
  );
}
