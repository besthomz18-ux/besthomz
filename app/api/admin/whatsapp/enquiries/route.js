import { getStaffSupabase } from "@/lib/auth/staff";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const phone = url.searchParams.get("phone");
  let query = supabase
    .from("whatsapp_enquiries")
    .select("*, whatsapp_customers(*), whatsapp_accounts(display_name, phone_number)")
    .order("created_at", { ascending: false })
    .limit(250);
  if (status) query = query.eq("status", status);
  if (phone) query = query.ilike("whatsapp_customers.normalized_phone", `%${phone}%`);
  const { data, error } = await query;
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ enquiries: data || [] });
}

export async function PATCH(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  if (!body.id) return Response.json({ error: "Enquiry id is required" }, { status: 400 });
  const allowed = ["New","Contacted","Interested","Follow-up Required","Converted","Not Interested"];
  if (body.status && !allowed.includes(body.status)) return Response.json({ error: "Invalid status" }, { status: 400 });
  const update = {};
  if (body.status) update.status = body.status;
  if (typeof body.internal_notes === "string") update.internal_notes = body.internal_notes;
  if (body.status === "Contacted") {
    update.last_contacted_at = new Date().toISOString();
  }
  const { error } = await supabase.from("whatsapp_enquiries").update(update).eq("id", body.id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (body.status === "Contacted") {
    const { data: settings } = await supabase
      .from("whatsapp_global_settings").select("*").eq("id", 1).maybeSingle();
    const { data: enquiry } = await supabase
      .from("whatsapp_enquiries").select("customer_id,account_id").eq("id", body.id).maybeSingle();
    if (settings?.followups_enabled && enquiry) {
      const interval = settings.followup_interval_days || 7;
      const scheduled = new Date(Date.now() + interval * 86400000).toISOString();
      await supabase.from("whatsapp_followups").insert({
        customer_id: enquiry.customer_id,
        enquiry_id: body.id,
        account_id: enquiry.account_id,
        scheduled_at: scheduled,
        message: settings.followup_message,
        retry_limit: settings.retry_limit,
      });
    }
  }
  if (["Converted","Not Interested"].includes(body.status)) {
    await supabase
      .from("whatsapp_followups")
      .update({ status: "cancelled", last_error: "Stopped by enquiry status" })
      .eq("enquiry_id", body.id)
      .eq("status", "pending");
  }
  return Response.json({ ok: true });
}
