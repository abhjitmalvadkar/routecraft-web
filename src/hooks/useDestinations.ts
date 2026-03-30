"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orgApi } from "@/lib/api";

export function useDestinations() {
  return useQuery({
    queryKey: ["org", "destinations"],
    queryFn: () => orgApi.listDestinations(),
    staleTime: 30_000,
  });
}

export function useCreateDestination() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: orgApi.createDestination,
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["org", "destinations"] }),
  });
}

export function useUpdateDestination() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { name?: string; country?: string; description?: string };
    }) => orgApi.updateDestination(id, data),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["org", "destinations"] }),
  });
}

export function useDeleteDestination() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orgApi.deleteDestination(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["org", "destinations"] }),
  });
}
