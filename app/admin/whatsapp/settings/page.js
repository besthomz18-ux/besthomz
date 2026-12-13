"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default function WhatsAppSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [autoReply, setAutoReply] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [templateName, setTemplateName] = useState("");
  const [templateBody, setTemplateBody] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function refresh() {
    const response = await fetch("/api/admin/whatsapp/settings", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not load settings");
    setSettings(data.settings || {});
    setAutoReply(data.autoReply || { enabled: true, welcome_message: "", duplicate_window_minutes: 60, keyword_replies: [] });
    setTemplates(data.templates || []);
  }

  useEffect(() => {
    const timer = setTimeout(() => refresh().catch((err) => setError(err.message)), 0);
    return () => clearTimeout(timer);
  }, []);

  async function save(event) {
    event.preventDefault();
    setError("");
    setSaved(false);
    const response = await fetch("/api/admin/whatsapp/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...settings, autoReply }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not save settings");
    else setSaved(true);
  }

  async function addTemplate() {
    if (!templateName || !templateBody) return;
    const response = await fetch("/api/admin/whatsapp/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ template: { name: templateName, body: templateBody } }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Could not add template");
    else {
      setTemplateName("");
      setTemplateBody("");
      await refresh();
    }
  }

  if (!settings) return <p className="text-sm text-bh-muted">Loading settings...</p>;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="WhatsApp Settings" description="Configure welcome replies, follow-ups, sending hours, retries, and templates." />
      {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {saved && <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Settings saved.</p>}
      <form onSubmit={save} className="grid gap-5 lg:grid-cols-2">
        <section className="bh-admin-surface rounded-2xl p-5">
          <h2 className="font-display text-lg font-semibold">Welcome auto-reply</h2>
          <label className="mt-4 flex items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={!!autoReply.enabled} onChange={(event) => setAutoReply({ ...autoReply, enabled: event.target.checked })} />
            Enable automatic welcome reply
          </label>
          <textarea value={autoReply.welcome_message || ""} onChange={(event) => setAutoReply({ ...autoReply, welcome_message: event.target.value })} rows="4" className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring" />
          <label className="mt-4 block text-sm font-semibold">Duplicate reply window (minutes)
            <input type="number" min="1" value={autoReply.duplicate_window_minutes || 60} onChange={(event) => setAutoReply({ ...autoReply, duplicate_window_minutes: Number(event.target.value) })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 bh-focus-ring" />
          </label>
        </section>

        <section className="bh-admin-surface rounded-2xl p-5">
          <h2 className="font-display text-lg font-semibold">Follow-up automation</h2>
          <label className="mt-4 flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={settings.followups_enabled} onChange={(event) => setSettings({ ...settings, followups_enabled: event.target.checked })} />Enable follow-ups</label>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-sm font-semibold">Interval (days)<input type="number" min="1" value={settings.followup_interval_days} onChange={(event) => setSettings({ ...settings, followup_interval_days: Number(event.target.value) })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 bh-focus-ring" /></label>
            <label className="text-sm font-semibold">Retry limit<input type="number" min="1" value={settings.retry_limit} onChange={(event) => setSettings({ ...settings, retry_limit: Number(event.target.value) })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 bh-focus-ring" /></label>
            <label className="text-sm font-semibold">Start hour (0-23)<input type="number" min="0" max="23" value={settings.sending_start_hour} onChange={(event) => setSettings({ ...settings, sending_start_hour: Number(event.target.value) })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 bh-focus-ring" /></label>
            <label className="text-sm font-semibold">End hour (1-24)<input type="number" min="1" max="24" value={settings.sending_end_hour} onChange={(event) => setSettings({ ...settings, sending_end_hour: Number(event.target.value) })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 bh-focus-ring" /></label>
          </div>
          <label className="mt-4 block text-sm font-semibold">Follow-up message<textarea value={settings.followup_message || ""} onChange={(event) => setSettings({ ...settings, followup_message: event.target.value })} rows="3" className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 bh-focus-ring" /></label>
        </section>

        <div className="lg:col-span-2">
          <button className="rounded-xl bg-bh-green px-5 py-2.5 text-sm font-semibold text-white bh-focus-ring">Save settings</button>
        </div>
      </form>

      <section className="bh-admin-surface rounded-2xl p-5">
        <h2 className="font-display text-lg font-semibold">Message templates</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {templates.map((template) => <div key={template.id} className="rounded-xl border border-white/70 bg-white/45 p-4"><p className="font-semibold">{template.name}</p><p className="mt-2 text-sm text-bh-muted">{template.body}</p></div>)}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-[240px_1fr_auto]">
          <input value={templateName} onChange={(event) => setTemplateName(event.target.value)} placeholder="Template name" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring" />
          <input value={templateBody} onChange={(event) => setTemplateBody(event.target.value)} placeholder="Hello {{customer_name}}..." className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm bh-focus-ring" />
          <button type="button" onClick={addTemplate} className="rounded-xl border border-bh-green/20 px-4 py-2 text-sm font-semibold text-bh-green bh-focus-ring">Add template</button>
        </div>
      </section>
    </div>
  );
}
