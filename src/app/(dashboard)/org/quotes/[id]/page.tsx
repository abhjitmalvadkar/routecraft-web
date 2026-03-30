"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { QuoteDetailView } from "@/components/quotes/QuoteDetailView";
import { useOrgQuote, useApproveQuote, useReworkQuote } from "@/hooks/useQuotes";
import { toast } from "sonner";

export default function OrgQuoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: quote, isLoading } = useOrgQuote(id);
  const approve = useApproveQuote();
  const rework = useReworkQuote();
  const [reworkOpen, setReworkOpen] = useState(false);
  const [comment, setComment] = useState("");

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!quote) return <p>Quote not found.</p>;

  const handleApprove = () => {
    approve.mutate(id, {
      onSuccess: () => toast.success("Quote approved"),
      onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed"),
    });
  };

  const handleRework = () => {
    if (!comment.trim()) { toast.error("Comment is required"); return; }
    rework.mutate({ id, comment }, {
      onSuccess: () => { toast.success("Quote sent back for rework"); setReworkOpen(false); setComment(""); },
    });
  };

  const actions =
    quote.status === "PENDING_APPROVAL" ? (
      <>
        <Button
          className="bg-mint-500 hover:bg-mint-600 text-white"
          onClick={handleApprove}
          disabled={approve.isPending}
        >
          {approve.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Approve"}
        </Button>
        <Button
          variant="outline"
          className="border-peach-300 text-peach-700 hover:bg-peach-50"
          onClick={() => setReworkOpen(true)}
        >
          Rework
        </Button>
      </>
    ) : null;

  return (
    <>
      <QuoteDetailView quote={quote} role="ORG_ADMIN" actions={actions} />

      <Dialog open={reworkOpen} onOpenChange={setReworkOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Back for Rework</DialogTitle>
          </DialogHeader>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Explain what needs to be changed..."
            rows={4}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReworkOpen(false)}>Cancel</Button>
            <Button onClick={handleRework} disabled={rework.isPending}>
              {rework.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Send Rework"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
