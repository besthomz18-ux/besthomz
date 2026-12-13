"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

const statuses = ["New","Contacted","Interested","Follow-up Required","Converted","Not Interested"];

export default function WhatsAppEnquiriesPage() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (phone) params.set("phone", phone);
    const response = await fetch(`/api/admin/whatsapp/enquiries?${params}`, { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load enquiries");
    setRows(data.enquiries || []);
  }

  useEffect(() => {
    const timer = setTimeout(() => refresh().catch((err) => setError(err.message)), 0);
    return () => clearTimeout(timer);
  }, [status]);

  async function update(id, patch) {
    setError("");
    const response = await fetch("/api/admin/whatsapp/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Update failed");
    await refresh();
  }

  async function search(event) {
    event.preventDefault();
    try { await refresh(); } catch (err) { setError(err.message); }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Enquiries" description="Search, qualify, and manage WhatsApp customer conversations." />
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <form onSubmit={search} className="flex flex-wrap gap-3 rounded-2xl border border-white/80 bg-white/55 p-4">
        <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Filter by WhatsApp number" className="min-w-56 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring" />
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring">
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button className="rounded-xl bg-bh-green px-4 py-2 text-sm font-semibold text-white bh-focus-ring">Search</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-white/80 bg-white/55">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-white/80 text-xs uppercase tracking-wider text-bh-muted">
            <tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Last message</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Account</th><th className="px-4 py-3">Date</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-white/60 last:border-0">
                <td className="px-4 py-3 font-semibold">{row.whatsapp_customers?.name || "Unknown"}</td>
                <td className="px-4 py-3">+{row.whatsapp_customers?.normalized_phone}</td>
                <td className="max-w-72 px-4 py-3"><p className="truncate">{row.last_message || "—"}</p></td>
                <td className="px-4 py-3">
                  <select defaultValue={row.status} onChange={(event) => update(row.id, { status: event.target.value })} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs bh-focus-ring">
                    {statuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3">{row.whatsapp_accounts?.phone_number ? `+${row.whatsapp_accounts.phone_number}` : "—"}</td>
                <td className="px-4 py-3 text-bh-muted">{new Date(row.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-8 text-center text-sm text-bh-muted">No enquiries found.</p>}
      </div>
    </div>
  );
}
