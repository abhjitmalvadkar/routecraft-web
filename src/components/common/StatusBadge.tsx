import { cn } from "@/lib/utils";
import { QUOTE_STATUS_LABELS, QUOTE_STATUS_COLORS } from "@/lib/constants";

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        QUOTE_STATUS_COLORS[status] || "bg-fog-200 text-text-secondary"
      )}
    >
      {QUOTE_STATUS_LABELS[status] || status}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const colors: Record<string, string> = {
    SUPER_ADMIN:
      "bg-lavender-100 text-lavender-700 dark:bg-lavender-900/40 dark:text-lavender-300",
    ORG_ADMIN:
      "bg-mint-50 text-mint-700 dark:bg-mint-800/30 dark:text-mint-400",
    AGENT:
      "bg-peach-50 text-peach-700 dark:bg-peach-800/30 dark:text-peach-400",
  };
  const labels: Record<string, string> = {
    SUPER_ADMIN: "Super Admin",
    ORG_ADMIN: "Org Admin",
    AGENT: "Agent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colors[role] || "bg-fog-200 text-text-secondary"
      )}
    >
      {labels[role] || role}
    </span>
  );
}

export type OrgStatus = "active" | "pending" | "suspended";

export function getOrgStatus(org: { isActive: boolean; orgAdmin?: { id?: string } | null }): OrgStatus {
  if (!org.isActive) return "suspended";
  if (!org.orgAdmin?.id) return "pending";
  return "active";
}

const ORG_STATUS_CONFIG: Record<OrgStatus, { label: string; className: string }> = {
  active: {
    label: "Active",
    className: "bg-mint-50 text-mint-700 dark:bg-mint-800/30 dark:text-mint-400",
  },
  pending: {
    label: "Pending Setup",
    className: "bg-peach-50 text-peach-700 dark:bg-peach-800/30 dark:text-peach-400",
  },
  suspended: {
    label: "Suspended",
    className: "bg-red-50 text-red-700 dark:bg-red-700/20 dark:text-red-400",
  },
};

export function OrgStatusBadge({ status }: { status: OrgStatus }) {
  const config = ORG_STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        config.className
      )}
    >
      {config.label}
    </span>
  );
}
