"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default function WhatsAppConversationsPage() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/whatsapp/enquiries", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setRows(data.enquiries || []))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Conversations" description="Recent incoming and outgoing WhatsApp enquiry conversations." />
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((row) => (
          <article key={row.id} className="bh-admin-surface rounded-2xl p-5">
            <p className="font-semibold">{row.whatsapp_customers?.name || "Unknown customer"}</p>
            <p className="mt-1 text-xs text-bh-muted">+{row.whatsapp_customers?.normalized_phone}</p>
            <div className="mt-4 rounded-xl bg-bh-green/5 px-3 py-3">
              <p className="text-xs font-semibold text-bh-green">{row.status}</p>
              <p className="mt-2 text-sm">{row.last_message || "No message"}</p>
            </div>
            <p className="mt-3 text-xs text-bh-muted">{new Date(row.updated_at).toLocaleString()}</p>
          </article>
        ))}
      </div>
      {!rows.length && <p className="text-sm text-bh-muted">No conversations yet.</p>}
    </div>
  );
}
