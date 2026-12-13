import { getStaffSupabase } from "@/lib/auth/staff";
import { callWhatsAppService } from "@/lib/whatsapp/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data: accounts } = await supabase
    .from("whatsapp_accounts")
    .select("*")
    .order("created_at", { ascending: false });
  let bridge = {};
  try {
    bridge = await callWhatsAppService("/status");
  } catch (error) {
    bridge = { unavailable: true, error: error.message };
  }
  return Response.json({ accounts: accounts || [], bridge });
}
