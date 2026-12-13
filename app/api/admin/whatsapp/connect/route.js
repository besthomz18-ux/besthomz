import { getStaffSupabase } from "@/lib/auth/staff";
import { callWhatsAppService } from "@/lib/whatsapp/server";

export async function POST(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  let accountId = body.accountId;
  if (!accountId) {
    const { data: existing } = await supabase
      .from("whatsapp_accounts")
      .select("id")
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();
    accountId = existing?.id;
  }
  if (!accountId) {
    const { data, error } = await supabase
      .from("whatsapp_accounts")
      .insert({ display_name: "Primary WhatsApp", status: "connecting" })
      .select("id")
      .single();
    if (error) return Response.json({ error: error.message }, { status: 500 });
    accountId = data.id;
  }
  await supabase.from("whatsapp_accounts").update({ status: "connecting", is_active: false }).eq("id", accountId);
  try {
    const result = await callWhatsAppService("/connect", {
      method: "POST",
      body: JSON.stringify({ accountId }),
    });
    return Response.json({ ...result, accountId });
  } catch (error) {
    await supabase.from("whatsapp_accounts").update({ status: "authentication_failed" }).eq("id", accountId);
    return Response.json({ error: error.message }, { status: 502 });
  }
}
