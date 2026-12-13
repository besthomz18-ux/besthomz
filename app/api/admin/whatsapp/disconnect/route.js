import { getStaffSupabase } from "@/lib/auth/staff";
import { callWhatsAppService } from "@/lib/whatsapp/server";

export async function POST(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (!body.accountId) return Response.json({ error: "accountId is required" }, { status: 400 });
  try {
    await callWhatsAppService("/disconnect", {
      method: "POST",
      body: JSON.stringify({ accountId: body.accountId }),
    });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 502 });
  }
}
