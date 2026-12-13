import Link from "next/link";
import { getStaffSupabase } from "@/lib/auth/staff";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export const dynamic = "force-dynamic";

async function count(supabase, table, filter) {
  let query = supabase.from(table).select("*", { count: "exact", head: true });
  if (filter?.column) query = query.eq(filter.column, filter.value);
  const { count: value } = await query;
  return value || 0;
}

export default async function WhatsAppDashboardPage() {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return <p>Unauthorized</p>;
  const [
    total, newCount, contacted, interested, converted,
    inbound, outbound, failed, followups,
  ] = await Promise.all([
    count(supabase, "whatsapp_enquiries"),
    count(supabase, "whatsapp_enquiries", { column: "status", value: "New" }),
    count(supabase, "whatsapp_enquiries", { column: "status", value: "Contacted" }),
    count(supabase, "whatsapp_enquiries", { column: "status", value: "Interested" }),
    count(supabase, "whatsapp_enquiries", { column: "status", value: "Converted" }),
    count(supabase, "whatsapp_messages", { column: "direction", value: "inbound" }),
    count(supabase, "whatsapp_messages", { column: "direction", value: "outbound" }),
    count(supabase, "whatsapp_messages", { column: "delivery_status", value: "failed" }),
    count(supabase, "whatsapp_followups", { column: "status", value: "pending" }),
  ]);
  const [{ data: account }, { data: recent }, { data: campaigns }] = await Promise.all([
    supabase.from("whatsapp_accounts").select("*").eq("is_active", true).maybeSingle(),
    supabase.from("whatsapp_messages").select("body,direction,created_at,whatsapp_customers(name,normalized_phone)").order("created_at", { ascending: false }).limit(8),
    supabase.from("whatsapp_campaigns").select("id,name,status,sent_contacts,failed_contacts,created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const cards = [
    ["Total enquiries", total, "/admin/whatsapp/enquiries"],
    ["New enquiries", newCount, "/admin/whatsapp/enquiries"],
    ["Contacted", contacted, "/admin/whatsapp/enquiries"],
    ["Interested", interested, "/admin/whatsapp/enquiries"],
    ["Converted", converted, "/admin/whatsapp/enquiries"],
    ["Follow-ups due", followups, "/admin/whatsapp/enquiries"],
    ["Messages sent", outbound, "/admin/whatsapp/enquiries"],
    ["Messages received", inbound, "/admin/whatsapp/enquiries"],
  ];
  return (
    <div className="space-y-6">
      <AdminPageHeader title="WhatsApp Dashboard" description="Live CRM, messaging, follow-up, and campaign activity." />
      <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/55 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-bh-muted">Active account</p>
          <p className="mt-1 font-semibold">{account ? `+${account.phone_number || ""}` : "Not connected"}</p>
        </div>
        <Link href="/admin/whatsapp" className="rounded-xl bg-bh-green px-4 py-2 text-sm font-semibold text-white">Manage</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, href]) => (
          <Link key={label} href={href} className="bh-admin-surface rounded-2xl p-5 transition hover:-translate-y-0.5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-bh-muted">{label}</p>
            <p className="mt-3 font-display text-3xl font-semibold text-bh-charcoal">{value}</p>
          </Link>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="bh-admin-surface rounded-2xl p-5">
          <h2 className="font-display text-lg font-semibold">Recent conversations</h2>
          <div className="mt-4 space-y-3">
            {(recent || []).map((message, index) => (
              <div key={index} className="rounded-xl border border-white/70 bg-white/45 p-3">
                <p className="text-xs font-semibold text-bh-green">{message.direction === "inbound" ? "Received" : "Sent"} · {new Date(message.created_at).toLocaleString()}</p>
                <p className="mt-1 text-sm">{message.body}</p>
              </div>
            ))}
            {!recent?.length && <p className="text-sm text-bh-muted">No WhatsApp messages yet.</p>}
          </div>
        </section>
        <section className="bh-admin-surface rounded-2xl p-5">
          <h2 className="font-display text-lg font-semibold">Recent campaigns</h2>
          <div className="mt-4 space-y-3">
            {(campaigns || []).map((campaign) => (
              <div key={campaign.id} className="flex items-center justify-between rounded-xl border border-white/70 bg-white/45 p-3">
                <div><p className="font-semibold">{campaign.name}</p><p className="text-xs text-bh-muted">{campaign.status}</p></div>
                <p className="text-sm"><span className="text-emerald-700">{campaign.sent_contacts}</span> sent / <span className="text-red-700">{campaign.failed_contacts}</span> failed</p>
              </div>
            ))}
            {!campaigns?.length && <p className="text-sm text-bh-muted">No campaigns yet.</p>}
          </div>
        </section>
      </div>
      <p className="text-xs text-bh-muted">Failed messages: {failed}</p>
    </div>
  );
}
