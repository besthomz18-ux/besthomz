import { getStaffSupabase } from "@/lib/auth/staff";
import { callWhatsAppService } from "@/lib/whatsapp/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase
    .from("whatsapp_campaigns")
    .select("*, whatsapp_campaign_contacts(id,status)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ campaigns: data || [] });
}

export function normalizeIndianPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return null;
}

export async function POST(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  if (!body.action) return Response.json({ error: "Action is required" }, { status: 400 });
  if (body.action === "pause" || body.action === "resume" || body.action === "cancel") {
    if (!body.campaignId) return Response.json({ error: "Campaign id is required" }, { status: 400 });
    const status = body.action === "pause" ? "paused" : body.action === "resume" ? "running" : "cancelled";
    const { error } = await supabase.from("whatsapp_campaigns").update({ status }).eq("id", body.campaignId);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    if (status === "cancelled") {
      await supabase.from("whatsapp_campaign_contacts").update({ status: "cancelled" }).eq("campaign_id", body.campaignId).eq("status", "pending");
    }
    if (status === "running") {
      try {
        await callWhatsAppService("/process-campaigns", { method: "POST", body: "{}" });
      } catch (error) {
        return Response.json({ error: error.message }, { status: 502 });
      }
    }
    return Response.json({ ok: true });
  }
  if (body.action === "create") {
    const rows = Array.isArray(body.records) ? body.records : [];
    if (!rows.length) return Response.json({ error: "No CSV records supplied" }, { status: 400 });
    const { data: activeAccount } = await supabase
      .from("whatsapp_accounts").select("id,status").eq("is_active", true).eq("status", "connected").limit(1).maybeSingle();
    if (!activeAccount) return Response.json({ error: "Connect a WhatsApp account first" }, { status: 409 });
    const { data: campaign, error: campaignError } = await supabase
      .from("whatsapp_campaigns")
      .insert({
        name: body.name || `Campaign ${new Date().toLocaleDateString()}`,
        account_id: activeAccount.id,
        status: "draft",
        interval_seconds: Number(body.intervalSeconds || 30),
      })
      .select("*")
      .single();
    if (campaignError) return Response.json({ error: campaignError.message }, { status: 500 });

    let valid = 0, invalid = 0, duplicate = 0, skipped = 0;
    const seen = new Set();
    const contacts = [];
    for (const row of rows) {
      const phone = normalizeIndianPhone(row.phone);
      if (!phone) { invalid++; continue; }
      const consent = String(row.consent || "").toLowerCase();
      if (consent !== "yes" && consent !== "true" && consent !== "opted_in") { skipped++; continue; }
      if (seen.has(phone)) { duplicate++; continue; }
      seen.add(phone);
      const template = String(body.template || "Hello {{customer_name}}, thank you for your interest!");
      const message = template.replace(/{{\s*customer_name\s*}}/gi, row.customer_name || "there");
      contacts.push({
        campaign_id: campaign.id,
        customer_name: row.customer_name || null,
        phone: row.phone,
        normalized_phone: phone,
        message,
        consent: "yes",
        status: "pending",
      });
      valid++;
    }
    if (contacts.length) {
      const { error: contactError } = await supabase.from("whatsapp_campaign_contacts").insert(contacts);
      if (contactError) return Response.json({ error: contactError.message }, { status: 500 });
    }
    await supabase.from("whatsapp_campaigns").update({
      total_contacts: rows.length,
      valid_contacts: valid,
      invalid_contacts: invalid,
      duplicate_contacts: duplicate,
      skipped_contacts: skipped,
    }).eq("id", campaign.id);
    await supabase.from("whatsapp_import_history").insert({
      file_name: body.fileName || "campaign.csv",
      campaign_id: campaign.id,
      total_rows: rows.length,
      valid_rows: valid,
      invalid_rows: invalid,
      duplicate_rows: duplicate,
      skipped_rows: skipped,
    });
    return Response.json({ ok: true, campaignId: campaign.id, valid, invalid, duplicate, skipped });
  }
  if (body.action === "launch") {
    if (!body.campaignId) return Response.json({ error: "Campaign id is required" }, { status: 400 });
    const { data: campaign } = await supabase
      .from("whatsapp_campaigns").select("*").eq("id", body.campaignId).maybeSingle();
    if (!campaign) return Response.json({ error: "Campaign not found" }, { status: 404 });
    await supabase.from("whatsapp_campaigns").update({ status: "running", started_at: new Date().toISOString() }).eq("id", campaign.id);
    try {
      const result = await callWhatsAppService("/process-campaigns", { method: "POST", body: "{}" });
      return Response.json({ ok: true, ...result });
    } catch (error) {
      return Response.json({ error: error.message }, { status: 502 });
    }
  }
  return Response.json({ error: "Unknown action" }, { status: 400 });
}
