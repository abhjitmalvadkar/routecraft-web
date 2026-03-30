"use client";

import { useParams } from "next/navigation";
import { CreateQuotePage } from "@/components/ai/CreateQuotePage";

export default function AdminCreateQuotePage() {
  const { id: orgId } = useParams<{ id: string }>();
  return <CreateQuotePage orgId={orgId} role="SUPER_ADMIN" />;
}
