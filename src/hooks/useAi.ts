"use client";

import { useMutation } from "@tanstack/react-query";
import { aiApi } from "@/lib/api";
import type { AiMessage } from "@/types";

export function useAiStart() {
  return useMutation({
    mutationFn: ({ message, orgId }: { message: string; orgId?: string }) =>
      aiApi.start(message, orgId),
  });
}

export function useAiContinue() {
  return useMutation({
    mutationFn: ({
      conversationHistory,
      answer,
      orgId,
    }: {
      conversationHistory: AiMessage[];
      answer: string | Record<string, unknown>;
      orgId?: string;
    }) => aiApi.continue(conversationHistory, answer, orgId),
  });
}
