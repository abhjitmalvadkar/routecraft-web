"use client";

import { useParams } from "next/navigation";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAdminQuoteDetail } from "@/hooks/useQuotes";
import { QuoteDetailView } from "@/components/quotes/QuoteDetailView";

export default function AdminQuoteDetailPage() {
  const { id: orgId, quoteId } = useParams<{ id: string; quoteId: string }>();
  const { data: quote, isLoading } = useAdminQuoteDetail(orgId, quoteId);

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!quote) return <p>Quote not found.</p>;

  return <QuoteDetailView quote={quote} role="SUPER_ADMIN" />;
}
