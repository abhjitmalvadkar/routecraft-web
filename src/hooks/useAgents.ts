"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orgApi } from "@/lib/api";

export function useAgents() {
  return useQuery({
    queryKey: ["org", "agents"],
    queryFn: () => orgApi.listAgents(),
    staleTime: 30_000,
  });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: ["org", "agents", id],
    queryFn: () => orgApi.getAgent(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useInviteAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: orgApi.inviteAgent,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["org", "agents"] }),
  });
}

export function useDeleteAgent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orgApi.deleteAgent(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["org", "agents"] }),
  });
}

export function useAgentMarkup(id: string) {
  return useQuery({
    queryKey: ["org", "agents", id, "markup"],
    queryFn: () => orgApi.getAgentMarkup(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useUpdateAgentMarkup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      options,
    }: {
      id: string;
      options: { percentage: number; flagged: boolean }[];
    }) => orgApi.updateAgentMarkup(id, options),
    onSuccess: (_data, vars) =>
      qc.invalidateQueries({
        queryKey: ["org", "agents", vars.id, "markup"],
      }),
  });
}
