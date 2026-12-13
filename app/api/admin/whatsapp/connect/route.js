import { getStaffSupabase } from "@/lib/auth/staff";
import { callWhatsAppService, WhatsAppServiceError } from "@/lib/whatsapp/server";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { supabase } = await getStaffSupabase();
    if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });

    let body = {};
    try {
      body = await request.json();
    } catch {
      // An empty request body is valid; connect the primary account.
    }

    let accountId = body.accountId;
    if (!accountId) {
      const { data: existing, error: lookupError } = await supabase
        .from("whatsapp_accounts")
        .select("id")
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();
      if (lookupError) {
        return Response.json({ error: "Could not load the WhatsApp account.", detail: lookupError.message }, { status: 500 });
      }
      accountId = existing?.id;
    }

    if (!accountId) {
      const { data, error } = await supabase
        .from("whatsapp_accounts")
        .insert({ display_name: "Primary WhatsApp", status: "connecting", is_active: false })
        .select("id")
        .single();
      if (error) {
        return Response.json({ error: "Could not create the WhatsApp account.", detail: error.message }, { status: 500 });
      }
      accountId = data.id;
    }

    const { error: updateError } = await supabase
      .from("whatsapp_accounts")
      .update({ status: "connecting", is_active: false })
      .eq("id", accountId);
    if (updateError) {
      return Response.json({ error: "Could not update the WhatsApp account.", detail: updateError.message }, { status: 500 });
    }

    const result = await callWhatsAppService("/connect", {
      method: "POST",
      body: JSON.stringify({ accountId }),
    });
    return Response.json({ ...result, accountId });
  } catch (error) {
    const status = error instanceof WhatsAppServiceError ? error.status : 500;
    return Response.json({
      error: error.message || "WhatsApp connection could not be started.",
      code: error.name || "WhatsAppConnectError",
    }, { status });
  }
}
