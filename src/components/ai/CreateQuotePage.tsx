"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ItineraryDisplay } from "@/components/itinerary/ItineraryDisplay";
import { AiPromptCard } from "./AiPromptCard";
import { useAiStart, useAiContinue } from "@/hooks/useAi";
import { useCreateAgentQuote } from "@/hooks/useQuotes";
import { useAuthStore } from "@/stores/authStore";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { AiMessage, AiPrompt, AiItinerary, AiResponse, Role, ItineraryDay } from "@/types";

const EXAMPLE_PROMPTS = [
  "3 day Dubai family trip",
  "5 day UAE luxury tour for a couple",
  "Weekend Abu Dhabi getaway",
  "7 day Dubai + Abu Dhabi group tour for 12 people",
];

interface Props {
  orgId?: string;
  role: Role;
}

export function CreateQuotePage({ orgId, role }: Props) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const aiStart = useAiStart();
  const aiContinue = useAiContinue();
  const createQuote = useCreateAgentQuote();

  const [phase, setPhase] = useState<"input" | "prompts" | "itinerary">("input");
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState<AiMessage[]>([]);
  const [currentPrompt, setCurrentPrompt] = useState<AiPrompt | null>(null);
  const [itinerary, setItinerary] = useState<AiItinerary | null>(null);
  const [days, setDays] = useState<ItineraryDay[]>([]);
  const isLoading = aiStart.isPending || aiContinue.isPending;

  const resolvedOrgId = orgId || user?.orgId;

  const handleResponse = useCallback((response: AiResponse, newConversation: AiMessage[]) => {
    setConversation(newConversation);
    if (response.type === "prompt") {
      setCurrentPrompt(response);
      setPhase("prompts");
    } else if (response.type === "itinerary") {
      setItinerary(response);
      setDays(response.days);
      setPhase("itinerary");
    }
  }, []);

  const handleStart = () => {
    if (!message.trim()) return;
    const userMsg: AiMessage = { role: "user", content: message };
    aiStart.mutate(
      { message, orgId: resolvedOrgId },
      {
        onSuccess: (response) => {
          const assistantMsg: AiMessage = {
            role: "assistant",
            content: JSON.stringify(response),
            parsedResponse: response,
          };
          handleResponse(response, [userMsg, assistantMsg]);
        },
        onError: (err: unknown) =>
          toast.error(err instanceof Error ? err.message : "AI request failed"),
      }
    );
  };

  const handleAnswer = (answer: string) => {
    const userMsg: AiMessage = { role: "user", content: answer };
    const newConv = [...conversation, userMsg];
    setCurrentPrompt(null);

    aiContinue.mutate(
      { conversationHistory: newConv, answer, orgId: resolvedOrgId },
      {
        onSuccess: (response) => {
          const assistantMsg: AiMessage = {
            role: "assistant",
            content: JSON.stringify(response),
            parsedResponse: response,
          };
          handleResponse(response, [...newConv, assistantMsg]);
        },
        onError: (err: unknown) =>
          toast.error(err instanceof Error ? err.message : "AI request failed"),
      }
    );
  };

  const handleRemoveService = (dayNumber: number, serviceIndex: number) => {
    setDays((prev) =>
      prev.map((d) =>
        d.dayNumber === dayNumber
          ? { ...d, services: d.services.filter((_, i) => i !== serviceIndex) }
          : d
      )
    );
  };

  const vendorTotal = days.reduce(
    (sum, d) => sum + d.services.reduce((s, svc) => s + svc.subtotal, 0),
    0
  );

  const handleProceed = () => {
    if (!itinerary) return;
    createQuote.mutate(
      {
        name: itinerary.name,
        destinations: itinerary.destinations,
        travelStartDate: itinerary.travelStartDate,
        travelEndDate: itinerary.travelEndDate,
        adultsCount: itinerary.adultsCount,
        childrenCount: itinerary.childrenCount,
        itinerary: days,
        vendorTotal,
        aiConversation: conversation,
        orgId: resolvedOrgId,
      } as Record<string, unknown>,
      {
        onSuccess: (quote) => {
          const basePath = role === "AGENT" ? "/agent" : "/org";
          router.push(`${basePath}/quotes/${quote.id}/pricing`);
        },
        onError: (err: unknown) =>
          toast.error(err instanceof Error ? err.message : "Failed to create quote"),
      }
    );
  };

  // ─── Phase 1: Input ───────────────────────────────────

  if (phase === "input") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center min-h-[60vh] max-w-2xl mx-auto space-y-8"
      >
        <div className="text-center space-y-2">
          <Sparkles className="h-10 w-10 text-lavender-500 mx-auto" />
          <h1 className="text-3xl font-semibold">Create New Quote</h1>
          <p className="text-muted-foreground">
            Describe the trip and let AI craft a complete itinerary
          </p>
        </div>

        <div className="w-full space-y-3">
          <div className="relative">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the trip you want to create... e.g., '5-day luxury Dubai trip for a honeymoon couple'"
              rows={3}
              className="pr-12 text-base resize-none"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleStart();
                }
              }}
            />
            <Button
              size="icon"
              className="absolute right-2 bottom-2 h-9 w-9"
              onClick={handleStart}
              disabled={!message.trim() || isLoading}
            >
              {isLoading ? (
                <LoadingSpinner size="sm" className="text-white" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {EXAMPLE_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => setMessage(prompt)}
                className="rounded-full border border-border px-3 py-1.5 text-xs sm:text-sm text-muted-foreground hover:bg-lavender-50 hover:text-lavender-700 hover:border-lavender-300 dark:hover:bg-lavender-900/30 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  // ─── Phase 2: Follow-Up Prompts ───────────────────────

  if (phase === "prompts") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        <h1 className="text-2xl font-semibold">Create New Quote</h1>

        {/* Conversation history */}
        <div className="space-y-3">
          {conversation.map((msg, i) => {
            if (msg.role === "user") {
              return (
                <div key={i} className="flex justify-end">
                  <div className="rounded-lg bg-lavender-50 dark:bg-lavender-900/30 px-4 py-2 text-sm max-w-[80%]">
                    {msg.content}
                  </div>
                </div>
              );
            }
            if (msg.parsedResponse?.type === "prompt") {
              return (
                <div key={i} className="text-sm text-muted-foreground italic">
                  {(msg.parsedResponse as AiPrompt).question}
                </div>
              );
            }
            return null;
          })}
        </div>

        {/* Current prompt */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-8"
            >
              <LoadingSpinner size="lg" />
              <p className="text-sm text-muted-foreground">Crafting your itinerary...</p>
            </motion.div>
          ) : currentPrompt ? (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <AiPromptCard prompt={currentPrompt} onAnswer={handleAnswer} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    );
  }

  // ─── Phase 3: Itinerary Generated ─────────────────────

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{itinerary?.name}</h1>
          <p className="text-sm text-muted-foreground">
            {itinerary?.destinations.join(", ")} &middot; {itinerary?.adultsCount} adults
            {itinerary?.childrenCount ? `, ${itinerary.childrenCount} children` : ""}
          </p>
        </div>
      </div>

      <ItineraryDisplay
        days={days}
        editable
        onRemove={handleRemoveService}
      />

      {/* Sticky bottom bar */}
      <div className="sticky bottom-0 bg-card border-t border-border p-4 -mx-4 md:-mx-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-muted-foreground">
            {days.reduce((s, d) => s + d.services.length, 0)} services across {days.length} days
          </span>
          <span className="text-lg font-semibold">
            Vendor Total: {formatCurrency(vendorTotal)}
          </span>
        </div>
        <Button size="lg" onClick={handleProceed} disabled={createQuote.isPending}>
          {createQuote.isPending ? (
            <LoadingSpinner size="sm" className="text-white" />
          ) : (
            "Proceed to Pricing →"
          )}
        </Button>
      </div>
    </motion.div>
  );
}
