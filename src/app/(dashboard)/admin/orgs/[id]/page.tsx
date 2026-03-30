"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Plus, MoreHorizontal, Pause, Play, Trash2, UserPlus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable, type Column } from "@/components/common/DataTable";
import { RoleBadge, OrgStatusBadge, getOrgStatus } from "@/components/common/StatusBadge";
import { TimeFilter } from "@/components/common/TimeFilter";
import { SimplePagination } from "@/components/common/SimplePagination";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useOrg, useOrgUsers } from "@/hooks/useOrgs";
import { formatDate, cn } from "@/lib/utils";
import { toast } from "sonner";
import type { User } from "@/types";

export default function OrgDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [timeFilter, setTimeFilter] = useState("All Time");
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const { data: org, isLoading: orgLoading } = useOrg(id);
  const { data: usersData, isLoading: usersLoading } = useOrgUsers(id, { page, limit, timeFilter });

  if (orgLoading) {
    return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  }

  if (!org) return <p>Organization not found.</p>;

  const handleSuspendUser = (u: User) => {
    toast.success(u.isActive ? `${u.name} suspended` : `${u.name} reactivated`);
  };

  const handleDeleteUser = () => {
    if (!deleteTarget) return;
    toast.success(`${deleteTarget.name} removed`);
    setDeleteTarget(null);
  };

  const columns: Column<User>[] = [
    { key: "name", label: "Name", sortable: true, sortValue: (u) => u.name, render: (u) => <span className="font-medium">{u.name}</span> },
    { key: "role", label: "Role", render: (u) => <RoleBadge role={u.role} /> },
    { key: "email", label: "Email", sortable: true, sortValue: (u) => u.email, render: (u) => u.email },
    {
      key: "status",
      label: "Status",
      render: (u) => (
        <span className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
          u.isActive
            ? "bg-mint-50 text-mint-700 dark:bg-mint-800/30 dark:text-mint-400"
            : "bg-red-50 text-red-700 dark:bg-red-700/20 dark:text-red-400"
        )}>
          {u.isActive ? "Active" : "Suspended"}
        </span>
      ),
    },
    { key: "created", label: "Joined", sortable: true, sortValue: (u) => u.createdAt, render: (u) => formatDate(u.createdAt) },
    {
      key: "actions",
      label: "",
      className: "w-10",
      render: (u) => {
        if (u.role === "ORG_ADMIN") return null;
        return (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {u.role === "AGENT" && u.isActive && (
                <DropdownMenuItem onClick={() => router.push(`/admin/orgs/${id}/agents/${u.id}/markup`)}>
                  <Settings className="h-4 w-4" />
                  Markup Config
                </DropdownMenuItem>
              )}
              {u.role === "AGENT" && (
                <>
                  <DropdownMenuItem onClick={() => handleSuspendUser(u)}>
                    {u.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {u.isActive ? "Suspend" : "Reactivate"}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setDeleteTarget(u)} className="text-red-500 focus:text-red-500">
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{org.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <OrgStatusBadge status={getOrgStatus(org)} />
            <span className="text-sm text-muted-foreground">/{org.slug}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => router.push(`/admin/orgs/${id}/edit`)}>Edit</Button>
          <Button variant="outline" size="sm" onClick={() => router.push(`/admin/orgs/${id}/invite`)}>
            <UserPlus className="h-4 w-4" /> Invite User
          </Button>
          <Button size="sm" onClick={() => router.push(`/admin/orgs/${id}/create-quote`)}>
            <Plus className="h-4 w-4" /> Create Quote
          </Button>
        </div>
      </div>

      <div className="flex justify-end">
        <TimeFilter value={timeFilter} onChange={setTimeFilter} />
      </div>

      <DataTable
        columns={columns}
        data={usersData?.items || []}
        isLoading={usersLoading}
        emptyTitle="No users"
        emptyDescription="This organization has no users yet."
        onRowClick={(u) => router.push(`/admin/orgs/${id}/users/${u.id}`)}
      />
      {usersData && <SimplePagination page={page} totalPages={usersData.totalPages} total={usersData.total} limit={usersData.limit} onPageChange={setPage} onLimitChange={setLimit} />}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Delete User"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from this organization? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDeleteUser}
      />
    </div>
  );
}
