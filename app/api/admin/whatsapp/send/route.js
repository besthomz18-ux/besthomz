import { getStaffSupabase } from "@/lib/auth/staff";
import { callWhatsAppService } from "@/lib/whatsapp/server";

export async function POST(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  if (!body.phone || !body.body) return Response.json({ error: "Phone and message are required" }, { status: 400 });
  try {
    const { data: account } = await supabase
      .from("whatsapp_accounts")
      .select("id,status")
      .eq("is_active", true)
      .eq("status", "connected")
      .limit(1)
      .maybeSingle();
    if (!account) return Response.json({ error: "No connected WhatsApp account" }, { status: 409 });
    const result = await callWhatsAppService("/send", {
      method: "POST",
      body: JSON.stringify({
        accountId: account.id,
        phone: body.phone,
        body: body.body,
        customerId: body.customerId,
        enquiryId: body.enquiryId,
      }),
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 502 });
  }
}
