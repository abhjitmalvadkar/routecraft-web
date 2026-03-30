"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { QuoteDetailView } from "@/components/quotes/QuoteDetailView";
import { useAgentQuote, useDeleteAgentQuote } from "@/hooks/useQuotes";
import { toast } from "sonner";

export default function AgentQuoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: quote, isLoading } = useAgentQuote(id);
  const deleteQuote = useDeleteAgentQuote();
  const [showDelete, setShowDelete] = useState(false);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!quote) return <p>Quote not found.</p>;

  const actions = (
    <>
      {quote.status === "REWORK" && (
        <Button onClick={() => router.push(`/agent/quotes/${id}/edit`)}>Edit Quote</Button>
      )}
      {(quote.status === "APPROVED" || quote.status === "READY_FOR_PRICING") && (
        <Button onClick={() => router.push(`/agent/quotes/${id}/send`)}>Send / Download</Button>
      )}
      {quote.status === "SENT" && (
        <Button variant="outline" onClick={() => router.push(`/agent/quotes/${id}/send`)}>Resend</Button>
      )}
      <Button variant="outline" className="text-red-500" onClick={() => setShowDelete(true)}>
        Delete
      </Button>
    </>
  );

  return (
    <>
      <QuoteDetailView quote={quote} role="AGENT" actions={actions} />
      <ConfirmDialog
        open={showDelete}
        onOpenChange={setShowDelete}
        title="Delete Quote"
        description="Are you sure you want to delete this quote?"
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          deleteQuote.mutate(id, {
            onSuccess: () => { toast.success("Quote deleted"); router.push("/agent/quotes"); },
          });
        }}
      />
    </>
  );
}
