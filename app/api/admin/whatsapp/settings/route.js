import { getStaffSupabase } from "@/lib/auth/staff";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const [{ data: globalSettings }, { data: templates }, { data: autoReply }] = await Promise.all([
    supabase.from("whatsapp_global_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("whatsapp_message_templates").select("*").order("created_at", { ascending: false }),
    supabase.from("whatsapp_auto_reply_settings").select("*").order("created_at", { ascending: false }).limit(1),
  ]);
  return Response.json({ settings: globalSettings, templates: templates || [], autoReply: autoReply?.[0] || null });
}

export async function PATCH(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  const globalUpdate = {};
  for (const key of ["followups_enabled","followup_interval_days","followup_message","sending_start_hour","sending_end_hour","retry_limit","campaign_interval_seconds","notification_settings"]) {
    if (body[key] !== undefined) globalUpdate[key] = body[key];
  }
  if (Object.keys(globalUpdate).length) {
    const { error } = await supabase.from("whatsapp_global_settings").update(globalUpdate).eq("id", 1);
    if (error) return Response.json({ error: error.message }, { status: 500 });
  }
  if (body.autoReply) {
    const { data: account } = await supabase
      .from("whatsapp_accounts").select("id").order("created_at", { ascending: false }).limit(1).maybeSingle();
    const payload = { ...body.autoReply, account_id: account?.id || null };
    const { error } = await supabase
      .from("whatsapp_auto_reply_settings")
      .upsert(payload, { onConflict: "account_id", ignoreDuplicates: false });
    if (error) return Response.json({ error: error.message }, { status: 500 });
  }
  if (body.template) {
    if (!body.template.name || !body.template.body) {
      return Response.json({ error: "Template name and body are required" }, { status: 400 });
    }
    const { error } = await supabase.from("whatsapp_message_templates").insert({
      name: body.template.name,
      body: body.template.body,
      category: body.template.category || "general",
      variables: body.template.variables || [],
    });
    if (error) return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
