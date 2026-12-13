"use client";

import { useEffect, useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CheckCircle2, LoaderCircle, LogOut, RefreshCw, Smartphone } from "lucide-react";

export default function WhatsAppConnectionPage() {
  const [accounts, setAccounts] = useState([]);
  const [bridge, setBridge] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const response = await fetch("/api/admin/whatsapp/status", { cache: "no-store" });
      const data = await response.json();
      setAccounts(data.accounts || []);
      setBridge(data.bridge || {});
      setError(data.error || "");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    const initial = setTimeout(refresh, 0);
    const timer = setInterval(refresh, 3000);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
    };
  }, []);

  async function connect(accountId) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/whatsapp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not start WhatsApp connection");
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function disconnect(accountId) {
    if (!window.confirm("Disconnect this WhatsApp account? Customer enquiries and campaign records will be kept.")) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/whatsapp/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not disconnect account");
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const account = accounts[0];
  const bridgeStatus = account ? bridge[account.id] : null;
  const status = bridgeStatus?.status || account?.status || "disconnected";

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Connect WhatsApp" description="Use WhatsApp Web QR authentication with a separate local WhatsApp service." />
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)]">
        <section className="bh-admin-surface rounded-2xl p-5 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bh-green/70">WhatsApp account</p>
              <h2 className="mt-2 font-display text-xl font-semibold">{account?.phone_number ? `+${account.phone_number}` : "No account connected"}</h2>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              status === "connected" ? "bg-emerald-100 text-emerald-700" :
              status === "connecting" ? "bg-amber-100 text-amber-700" :
              status === "authentication_failed" ? "bg-red-100 text-red-700" :
              "bg-slate-100 text-slate-700"
            }`}>{status.replaceAll("_", " ")}</span>
          </div>

          {bridgeStatus?.qr ? (
            <div className="mt-6 flex flex-col items-center rounded-2xl border border-white/80 bg-white/55 p-5">
              <img src={bridgeStatus.qr} alt="WhatsApp QR code" className="h-64 w-64 rounded-xl bg-white p-2" />
              <p className="mt-4 text-center text-sm text-bh-muted">Open WhatsApp on your phone, choose Linked Devices, then scan this code.</p>
            </div>
          ) : status === "connected" ? (
            <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50/60 p-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <p className="mt-3 font-semibold text-emerald-800">Account connected</p>
              <p className="mt-1 text-sm text-bh-muted">Messages are routed through {account?.phone_number ? `+${account.phone_number}` : "this account"}.</p>
            </div>
          ) : (
            <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-white/80 bg-white/55 p-6 text-center">
              <Smartphone className="h-12 w-12 text-bh-green/50" />
              <p className="mt-3 text-sm text-bh-muted">Generate a QR code to connect or reconnect a WhatsApp number.</p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" disabled={busy} onClick={() => connect(account?.id)} className="inline-flex items-center gap-2 rounded-xl bg-bh-green px-4 py-2.5 text-sm font-semibold text-white bh-focus-ring disabled:opacity-60">
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              {account ? "Reconnect WhatsApp" : "Connect WhatsApp"}
            </button>
            {account && status !== "disconnected" && (
              <button type="button" disabled={busy} onClick={() => disconnect(account.id)} className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 bh-focus-ring disabled:opacity-60">
                <LogOut className="h-4 w-4" /> Disconnect
              </button>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="bh-admin-surface rounded-2xl p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-bh-muted">Connection details</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-bh-muted">Status</dt><dd className="font-semibold">{status}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-bh-muted">Last connected</dt><dd>{account?.last_connected_at ? new Date(account.last_connected_at).toLocaleString() : "Never"}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-bh-muted">Bridge</dt><dd>{bridge?.unavailable ? "Offline" : "Available"}</dd></div>
            </dl>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-900">
            <p className="font-semibold">Account switching is data-safe</p>
            <p className="mt-2 leading-6">Existing customers, enquiries, follow-ups, and campaign records remain unchanged. Pending jobs stay linked to their original account.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
