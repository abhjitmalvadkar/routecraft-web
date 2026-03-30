"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orgApi } from "@/lib/api";
import type { Service } from "@/types";

export function useServices(params: {
  category?: string;
  destinationId?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["org", "services", params],
    queryFn: () => orgApi.listServices(params),
    staleTime: 30_000,
  });
}

export function useService(id: string) {
  return useQuery({
    queryKey: ["org", "services", id],
    queryFn: () => orgApi.getService(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useCreateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Service>) => orgApi.createService(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["org", "services"] }),
  });
}

export function useUpdateService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Service> }) =>
      orgApi.updateService(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["org", "services"] }),
  });
}

export function useDeleteService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orgApi.deleteService(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["org", "services"] }),
  });
}
