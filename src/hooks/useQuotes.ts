"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orgApi, agentApi, adminApi } from "@/lib/api";
import type { Quote, ItineraryDay } from "@/types";

// ─── Org Admin quotes ──────────────────────────────────

export function useOrgQuotes(params: {
  status?: string;
  timeFilter?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["org", "quotes", params],
    queryFn: () => orgApi.listQuotes(params),
    staleTime: 30_000,
  });
}

export function useOrgQuote(id: string) {
  return useQuery({
    queryKey: ["org", "quotes", id],
    queryFn: () => orgApi.getQuote(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useApprovals() {
  return useQuery({
    queryKey: ["org", "approvals"],
    queryFn: () => orgApi.getApprovals(),
    staleTime: 30_000,
  });
}

export function useApproveQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orgApi.approveQuote(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["org", "quotes"] });
      qc.invalidateQueries({ queryKey: ["org", "approvals"] });
    },
  });
}

export function useReworkQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      orgApi.reworkQuote(id, comment),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["org", "quotes"] });
      qc.invalidateQueries({ queryKey: ["org", "approvals"] });
    },
  });
}

// ─── Agent quotes ──────────────────────────────────────

export function useAgentQuotes(params: {
  status?: string;
  timeFilter?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ["agent", "quotes", params],
    queryFn: () => agentApi.listQuotes(params),
    staleTime: 30_000,
  });
}

export function useAgentQuote(id: string) {
  return useQuery({
    queryKey: ["agent", "quotes", id],
    queryFn: () => agentApi.getQuote(id),
    enabled: !!id,
    staleTime: 30_000,
  });
}

export function useCreateAgentQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Quote>) => agentApi.createQuote(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agent", "quotes"] }),
  });
}

export function useUpdateItinerary() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, itinerary }: { id: string; itinerary: ItineraryDay[] }) =>
      agentApi.updateItinerary(id, itinerary),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agent", "quotes"] }),
  });
}

export function useSetAgentPricing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        markupType: string;
        markupValue: number;
        pricingFormat: string;
        validUntil?: string;
      };
    }) => agentApi.setPricing(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agent", "quotes"] }),
  });
}

export function useSendAgentQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { email: string; personalNote?: string };
    }) => agentApi.sendQuote(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agent", "quotes"] }),
  });
}

export function useDeleteAgentQuote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => agentApi.deleteQuote(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["agent", "quotes"] }),
  });
}

// ─── Admin quote detail ────────────────────────────────

export function useAdminQuoteDetail(orgId: string, quoteId: string) {
  return useQuery({
    queryKey: ["admin", "orgs", orgId, "quotes", quoteId],
    queryFn: () => adminApi.getQuoteDetail(orgId, quoteId),
    enabled: !!orgId && !!quoteId,
    staleTime: 30_000,
  });
}
