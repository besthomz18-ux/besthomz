"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default function WhatsAppFollowupsPage() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  async function refresh() {
    const response = await fetch("/api/admin/whatsapp/followups", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load follow-ups");
    setRows(data.followups || []);
  }

  useEffect(() => {
    const timer = setTimeout(() => refresh().catch((err) => setError(err.message)), 0);
    return () => clearTimeout(timer);
  }, []);

  async function cancel(id) {
    await fetch("/api/admin/whatsapp/followups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "cancel" }),
    });
    await refresh();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Follow-ups" description="Pending and completed account-aware WhatsApp follow-up jobs." />
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="overflow-x-auto rounded-2xl border border-white/80 bg-white/55">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-white/80 text-xs uppercase tracking-wider text-bh-muted"><tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Scheduled</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Account</th><th className="px-4 py-3">Action</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-white/60 last:border-0">
                <td className="px-4 py-3 font-semibold">{row.whatsapp_customers?.name || `+${row.whatsapp_customers?.normalized_phone}`}</td>
                <td className="px-4 py-3">{new Date(row.scheduled_at).toLocaleString()}</td>
                <td className="px-4 py-3">{row.status}</td>
                <td className="px-4 py-3">{row.whatsapp_accounts?.phone_number ? `+${row.whatsapp_accounts.phone_number}` : "Retained"}</td>
                <td className="px-4 py-3">{row.status === "pending" && <button onClick={() => cancel(row.id)} className="text-xs font-semibold text-red-700">Cancel</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-8 text-center text-sm text-bh-muted">No follow-ups scheduled.</p>}
      </div>
    </div>
  );
}
