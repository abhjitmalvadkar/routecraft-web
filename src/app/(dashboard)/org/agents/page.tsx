"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, MoreHorizontal, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTable, type Column } from "@/components/common/DataTable";
import { SimplePagination } from "@/components/common/SimplePagination";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAgents } from "@/hooks/useAgents";
import { formatDate, cn } from "@/lib/utils";
import type { User } from "@/types";

export default function AgentsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { data: agents, isLoading } = useAgents();

  // Client-side pagination for mock data
  const allAgents = agents || [];
  const totalPages = Math.ceil(allAgents.length / limit);
  const paginatedAgents = allAgents.slice((page - 1) * limit, page * limit);

  const columns: Column<User>[] = [
    { key: "name", label: "Name", sortable: true, sortValue: (u) => u.name, render: (u) => <span className="font-medium">{u.name}</span> },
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
      render: (u) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {u.isActive && (
                <DropdownMenuItem onClick={() => router.push(`/org/agents/${u.id}/markup`)}>
                  <Settings className="h-4 w-4" />
                  Markup Config
                </DropdownMenuItem>
              )}
              <DropdownMenuItem className="text-red-500 focus:text-red-500">
                <Trash2 className="h-4 w-4" />
                Remove Agent
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Agents</h1>
        <Button onClick={() => router.push("/org/agents/invite")}>
          <UserPlus className="h-4 w-4" /> Invite Agent
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={paginatedAgents}
        emptyTitle="No agents"
        emptyDescription="Invite your first agent to get started."
        onRowClick={(u) => router.push(`/org/agents/${u.id}`)}
      />
      <SimplePagination
        page={page}
        totalPages={totalPages}
        total={allAgents.length}
        limit={limit}
        onPageChange={setPage}
        onLimitChange={setLimit}
      />
    </div>
  );
}
