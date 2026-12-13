"use client";

import { useEffect, useState } from "react";
import Papa from "papaparse";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Pause, Play, Upload, XCircle } from "lucide-react";

export default function WhatsAppCampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [records, setRecords] = useState([]);
  const [fileName, setFileName] = useState("");
  const [template, setTemplate] = useState("Hello {{customer_name}}, thank you for your interest!");
  const [name, setName] = useState("");
  const [intervalSeconds, setIntervalSeconds] = useState(30);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const response = await fetch("/api/admin/whatsapp/campaigns", { cache: "no-store" });
    const data = await response.json();
    if (response.ok) setCampaigns(data.campaigns || []);
  }

  useEffect(() => {
    const timer = setTimeout(() => refresh().catch(() => {}), 0);
    return () => clearTimeout(timer);
  }, []);

  function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase(),
      complete: (result) => {
        setRecords(result.data);
        setError(result.errors.length ? "Some CSV rows could not be parsed." : "");
      },
    });
  }

  async function createCampaign() {
    if (!records.length) { setError("Upload a CSV before creating a campaign."); return; }
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/whatsapp/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create", records, fileName, name, template, intervalSeconds }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) { setError(data.error || "Could not create campaign"); return; }
    await refresh();
  }

  async function campaignAction(action, campaignId) {
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/whatsapp/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, campaignId }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) { setError(data.error || "Campaign action failed"); return; }
    await refresh();
  }

  const validPreview = records.filter((row) => String(row.consent || "").toLowerCase() === "yes").length;
  const invalidPreview = records.filter((row) => !/^\d{10}$/.test(String(row.phone || "").replace(/\D/g, "")) && !/^\d{12}$/.test(String(row.phone || "").replace(/\D/g, ""))).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Campaigns & CSV Import" description="Import consented contacts and send personalized WhatsApp campaigns through a controlled queue." />
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <section className="bh-admin-surface rounded-2xl p-5">
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold">Campaign name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Monthly furniture enquiry" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Sending interval (seconds)</span>
            <input type="number" min="5" value={intervalSeconds} onChange={(event) => setIntervalSeconds(Number(event.target.value))} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring" />
          </label>
        </div>
        <label className="mt-4 block">
          <span className="text-sm font-semibold">Personalized message template</span>
          <textarea value={template} onChange={(event) => setTemplate(event.target.value)} rows="3" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring" />
        </label>
        <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-bh-green/30 bg-bh-green/5 px-4 py-5 text-sm font-semibold text-bh-green bh-focus-ring">
          <Upload className="h-5 w-5" />
          <span>{fileName || "Upload customer_name,phone,message,consent CSV"}</span>
          <input type="file" accept=".csv,text/csv" onChange={upload} className="sr-only" />
        </label>
        {records.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-emerald-50 p-3"><p className="text-xs text-emerald-700">Consent records</p><p className="mt-1 text-xl font-semibold">{validPreview}</p></div>
            <div className="rounded-xl bg-amber-50 p-3"><p className="text-xs text-amber-700">Invalid previews</p><p className="mt-1 text-xl font-semibold">{invalidPreview}</p></div>
            <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-700">Total rows</p><p className="mt-1 text-xl font-semibold">{records.length}</p></div>
          </div>
        )}
        <button type="button" disabled={busy} onClick={createCampaign} className="mt-4 rounded-xl bg-bh-green px-4 py-2.5 text-sm font-semibold text-white bh-focus-ring disabled:opacity-60">Create campaign</button>
      </section>

      <section className="bh-admin-surface rounded-2xl p-5">
        <h2 className="font-display text-lg font-semibold">Campaign history</h2>
        <div className="mt-4 space-y-3">
          {campaigns.map((campaign) => (
            <div key={campaign.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/70 bg-white/45 p-4">
              <div><p className="font-semibold">{campaign.name}</p><p className="mt-1 text-xs text-bh-muted">{campaign.status} · {campaign.sent_contacts || 0} sent · {campaign.failed_contacts || 0} failed</p></div>
              <div className="flex gap-2">
                {campaign.status === "draft" && <button disabled={busy} onClick={() => campaignAction("launch", campaign.id)} className="inline-flex items-center gap-2 rounded-lg bg-bh-green px-3 py-2 text-xs font-semibold text-white"><Play className="h-3.5 w-3.5" />Launch</button>}
                {campaign.status === "running" && <button disabled={busy} onClick={() => campaignAction("pause", campaign.id)} className="inline-flex items-center gap-2 rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700"><Pause className="h-3.5 w-3.5" />Pause</button>}
                {campaign.status === "paused" && <button disabled={busy} onClick={() => campaignAction("resume", campaign.id)} className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-700"><Play className="h-3.5 w-3.5" />Resume</button>}
                {["draft","running","paused"].includes(campaign.status) && <button disabled={busy} onClick={() => campaignAction("cancel", campaign.id)} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700"><XCircle className="h-3.5 w-3.5" />Cancel</button>}
              </div>
            </div>
          ))}
          {!campaigns.length && <p className="text-sm text-bh-muted">No campaigns yet.</p>}
        </div>
      </section>
    </div>
  );
}
