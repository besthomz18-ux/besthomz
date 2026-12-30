"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  adminUpdateQuoteStatus,
  adminSaveQuoteNotes,
  adminSetQuoteApprovedTotal,
  adminConvertQuoteToOrder,
} from "@/app/actions/admin/quotes";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { site } from "@/config/site";
import { whatsAppHref } from "@/lib/utils/whatsapp";

const ACTIONS = [
  { status: "contacted", label: "Mark contacted" },
  { status: "requirement_confirmed", label: "Confirm requirement" },
  { status: "quote_prepared", label: "Prepare quote" },
  { status: "awaiting_customer", label: "Await customer" },
  { status: "approved", label: "Approve" },
  { status: "rejected", label: "Reject" },
  { status: "closed", label: "Close" },
];

export function QuoteAdminActions({ quote }) {
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState(false);
  const router = useRouter();

  function runAction(action, successMessage) {
    setFeedback("");
    setFeedbackError(false);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result?.ok) {
          setFeedback(result?.error || "The action could not be completed.");
          setFeedbackError(true);
          return;
        }
        setFeedback(successMessage);
        router.refresh();
      } catch {
        setFeedback("Something went wrong. Please try again.");
        setFeedbackError(true);
      }
    });
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${feedbackError ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
          {feedback}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {ACTIONS.map((a) => (
          <Button
            key={a.status}
            size="sm"
            variant={quote.status === a.status ? "primary" : "outline"}
            loading={pending}
            disabled={pending || quote.status === a.status}
            onClick={() => runAction(() => adminUpdateQuoteStatus(quote.id, a.status), `Quote status updated to ${a.label.toLowerCase()}.`)}
          >
            {a.label}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {quote.phone && (
          <Button href={`tel:${quote.phone.replace(/\\s/g, "")}`} variant="outline" size="sm">Call customer</Button>
        )}
        {quote.email && (
          <Button href={`mailto:${quote.email}`} variant="outline" size="sm">Email customer</Button>
        )}
        {quote.phone && (
          <Button
            href={whatsAppHref(`Hello ${quote.full_name}, regarding your Best Homz quote ${quote.quote_number}.`)}
            variant="outline" size="sm" target="_blank" rel="noopener noreferrer"
          >
            WhatsApp
          </Button>
        )}
      </div>
      <form
        className="rounded-2xl border border-bh-border bg-white/80 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          runAction(() => adminSetQuoteApprovedTotal(quote.id, formData), "Approved total saved.");
        }}
      >
        <label className="text-sm font-medium">Approved total (INR)</label>
        <input
          name="approved_total" type="number" step="0.01" min="0"
          className="mt-2 w-full rounded-xl border border-bh-border px-3 py-2 text-sm"
          defaultValue={quote.approved_total ?? ""}
        />
        <Button type="submit" size="sm" className="mt-2" loading={pending} disabled={pending}>Save approved total</Button>
      </form>
      {(quote.status === "approved" || quote.status === "converted_to_order") && (
        <div className="flex flex-wrap gap-2">
          {quote.status === "approved" && (
            <Button
              loading={pending}
              disabled={pending}
              onClick={() => runAction(async () => {
                const result = await adminConvertQuoteToOrder(quote.id);
                if (result.ok && result.orderId) {
                  window.location.href = `/admin/orders/${result.orderId}`;
                }
                return result;
              }, "Quote converted to an order.")}
            >
              Convert to order
            </Button>
          )}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const notes = new FormData(e.currentTarget).get("notes")?.toString();
          runAction(() => adminSaveQuoteNotes(quote.id, notes), "Internal notes saved.");
        }}
      >
        <label className="text-sm font-medium">Internal notes (staff only)</label>
        <Textarea name="notes" rows={4} className="mt-2" defaultValue={quote.internal_notes || ""} />
        <Button type="submit" size="sm" className="mt-2" loading={pending} disabled={pending}>Save notes</Button>
      </form>
      <p className="text-xs text-bh-muted">Business line: {site.phone}</p>
    </div>
  );
}
