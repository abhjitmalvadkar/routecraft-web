"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, Download, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { useAgentQuote, useSendAgentQuote } from "@/hooks/useQuotes";
import { agentApi } from "@/lib/api";
import { generatePdfFilename } from "@/lib/utils";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().email("Invalid email"),
  personalNote: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function SendQuotePage() {
  const { id } = useParams<{ id: string }>();
  const { data: quote, isLoading } = useAgentQuote(id);
  const sendQuote = useSendAgentQuote();
  const [downloading, setDownloading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", personalNote: "" },
  });

  const onSend = (data: FormValues) => {
    sendQuote.mutate(
      { id, data },
      {
        onSuccess: () => toast.success(`Quote sent to ${data.email}`),
        onError: (err: unknown) => toast.error(err instanceof Error ? err.message : "Failed to send"),
      }
    );
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await agentApi.downloadQuote(id);
      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = quote ? generatePdfFilename(quote.name) : "quote.pdf";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("PDF downloaded");
    } catch {
      toast.error("Download failed");
    } finally {
      setDownloading(false);
    }
  };

  if (isLoading) return <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>;
  if (!quote) return <p>Quote not found.</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Send Quote</h1>
        <p className="text-sm text-muted-foreground mt-1">{quote.name}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Email form */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Mail className="h-4 w-4 text-lavender-500" />
                <h2 className="text-base font-semibold">Send via Email</h2>
              </div>
              <form onSubmit={handleSubmit(onSend)} className="space-y-4">
                <div className="space-y-2">
                  <Label>Enter your email — you'll receive the quote and forward it to your client</Label>
                  <Input {...register("email")} type="email" placeholder="you@email.com" className={errors.email ? "border-red-500" : ""} />
                  {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Personal Note (optional)</Label>
                  <Textarea {...register("personalNote")} rows={3} placeholder="Add a note for your client..." />
                </div>
                <Button type="submit" className="w-full" disabled={sendQuote.isPending}>
                  {sendQuote.isPending ? <LoadingSpinner size="sm" className="text-white" /> : "Send Quote"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-4">
                <Download className="h-4 w-4 text-lavender-500" />
                <h2 className="text-base font-semibold">Download PDF</h2>
              </div>
              <Button variant="outline" className="w-full" onClick={handleDownload} disabled={downloading}>
                {downloading ? <LoadingSpinner size="sm" /> : "Download Quote as PDF"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Info sidebar */}
        <div>
          <Card>
            <CardContent className="pt-6 space-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-foreground" />
                <h3 className="text-sm font-semibold text-foreground">How it works</h3>
              </div>
              <ol className="space-y-1.5 list-decimal list-inside">
                <li>Enter your own email address</li>
                <li>You receive the formatted email + PDF</li>
                <li>Review it, then forward to your client</li>
                <li>Your client sees only the final price</li>
              </ol>
              <p className="pt-2 text-xs">The client never sees vendor rates or your markup.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
