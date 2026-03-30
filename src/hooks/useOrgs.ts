"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/api";

export function useAdminDashboard(timeFilter?: string) {
  return useQuery({
    queryKey: ["admin", "dashboard", timeFilter],
    queryFn: () => adminApi.getDashboard(timeFilter),
    staleTime: 30_000,
  });
}

export function useOrgs(params: {
  page?: number;
  limit?: number;
  search?: string;
  timeFilter?: string;
}) {
  return useQuery({
    queryKey: ["admin", "orgs", params],
    queryFn: () => adminApi.listOrgs(params),
    staleTime: 30_000,
  });
}

export function useOrg(id: string) {
  return useQuery({
    queryKey: ["admin", "orgs", id],
    queryFn: () => adminApi.getOrg(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useCreateOrg() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createOrg,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orgs"] }),
  });
}

export function useUpdateOrg() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { name?: string; slug?: string; description?: string } }) =>
      adminApi.updateOrg(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orgs"] }),
  });
}

export function useUpdateOrgStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateOrgStatus(id, isActive),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orgs"] }),
  });
}

export function useDeleteOrg() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteOrg(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "orgs"] }),
  });
}

export function useCreateOrgAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orgId, data }: { orgId: string; data: { name: string; email: string } }) =>
      adminApi.createOrgAdmin(orgId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useOrgUsers(orgId: string, params: { page?: number; limit?: number; timeFilter?: string }) {
  return useQuery({
    queryKey: ["admin", "orgs", orgId, "users", params],
    queryFn: () => adminApi.getOrgUsers(orgId, params),
    enabled: !!orgId,
    staleTime: 30_000,
  });
}

export function useUserDashboard(orgId: string, userId: string) {
  return useQuery({
    queryKey: ["admin", "orgs", orgId, "users", userId],
    queryFn: () => adminApi.getUserDashboard(orgId, userId),
    enabled: !!orgId && !!userId,
    staleTime: 30_000,
  });
}
