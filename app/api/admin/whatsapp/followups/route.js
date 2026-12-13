import { getStaffSupabase } from "@/lib/auth/staff";

export const dynamic = "force-dynamic";

export async function GET() {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await supabase
    .from("whatsapp_followups")
    .select("*, whatsapp_customers(name,normalized_phone), whatsapp_accounts(phone_number)")
    .order("scheduled_at", { ascending: true })
    .limit(250);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ followups: data || [] });
}

export async function PATCH(request) {
  const { supabase } = await getStaffSupabase();
  if (!supabase) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  if (!body.id) return Response.json({ error: "Follow-up id is required" }, { status: 400 });
  if (body.action === "cancel") {
    const { error } = await supabase.from("whatsapp_followups").update({ status: "cancelled" }).eq("id", body.id);
    if (error) return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
