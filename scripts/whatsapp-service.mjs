import express from "express";
import { Server } from "socket.io";
import { createServer } from "node:http";
import QRCode from "qrcode";
import pkg from "whatsapp-web.js";
import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";

const { Client, LocalAuth } = pkg;

const port = Number(process.env.PORT || process.env.WHATSAPP_SERVICE_PORT || 3200);
const serviceToken = process.env.WHATSAPP_SERVICE_TOKEN;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}
if (!serviceToken) {
  throw new Error("WHATSAPP_SERVICE_TOKEN is required");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
  realtime: { transport: WebSocket },
});

const app = express();
app.use(express.json({ limit: "2mb" }));
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

const clients = new Map();
const status = new Map();

function normalizePhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length > 12) digits = digits.slice(-12);
  return digits;
}

function requireServiceToken(req, res, next) {
  if (req.headers.authorization !== `Bearer ${serviceToken}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

async function log(accountId, event, level = "info", details = {}) {
  await supabase.from("whatsapp_activity_logs").insert({
    account_id: accountId || null,
    event,
    level,
    details,
  });
}

async function getAccount(accountId) {
  const { data, error } = await supabase
    .from("whatsapp_accounts")
    .select("*")
    .eq("id", accountId)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("WhatsApp account not found");
  return data;
}

async function findOrCreateCustomer(phone, name, accountId, source = "whatsapp") {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) throw new Error("Invalid phone number");
  const { data: existing } = await supabase
    .from("whatsapp_customers")
    .select("*")
    .eq("normalized_phone", normalizedPhone)
    .maybeSingle();
  if (existing) {
    if (name || accountId) {
      await supabase
        .from("whatsapp_customers")
        .update({
          name: existing.name || name || null,
          account_id: existing.account_id || accountId,
          source: existing.source || source,
        })
        .eq("id", existing.id);
    }
    return existing;
  }
  const { data, error } = await supabase
    .from("whatsapp_customers")
    .insert({
      normalized_phone: normalizedPhone,
      display_phone: `+${normalizedPhone}`,
      name: name || null,
      consent_status: "unknown",
      source,
      account_id: accountId,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

async function handleIncomingMessage(message, accountId) {
  if (message.fromMe || message.isStatus) return;
  const remote = await message.getContact();
  const phone = String(message.from || "").replace("@c.us", "");
  if (!phone) return;
  const customer = await findOrCreateCustomer(phone, remote?.name || remote?.pushname, accountId);
  const { data: enquiry } = await supabase
    .from("whatsapp_enquiries")
    .select("*")
    .eq("customer_id", customer.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  let enquiryRecord = enquiry;
  if (!enquiryRecord) {
    const { data, error } = await supabase
      .from("whatsapp_enquiries")
      .insert({
        customer_id: customer.id,
        account_id: accountId,
        source: "whatsapp",
        status: "New",
        last_message: message.body,
      })
      .select("*")
      .single();
    if (error) throw error;
    enquiryRecord = data;
  } else {
    await supabase
      .from("whatsapp_enquiries")
      .update({ account_id: accountId, last_message: message.body, updated_at: new Date().toISOString() })
      .eq("id", enquiryRecord.id);
  }

  await supabase.from("whatsapp_messages").upsert(
    {
      account_id: accountId,
      customer_id: customer.id,
      enquiry_id: enquiryRecord.id,
      remote_id: message.id._serialized,
      direction: "inbound",
      body: message.body,
      delivery_status: "received",
      sent_at: new Date().toISOString(),
    },
    { onConflict: "remote_id", ignoreDuplicates: true },
  );

  const { data: settings } = await supabase
    .from("whatsapp_auto_reply_settings")
    .select("*")
    .eq("account_id", accountId)
    .maybeSingle();
  const enabled = settings?.enabled !== false;
  if (!enabled) return;

  const lowerBody = String(message.body || "").toLowerCase();
  let reply = settings?.welcome_message;
  for (const rule of settings?.keyword_replies || []) {
    if (rule?.keyword && lowerBody.includes(String(rule.keyword).toLowerCase())) {
      reply = rule.reply;
      break;
    }
  }
  if (!reply) return;

  const windowMinutes = settings?.duplicate_window_minutes || 60;
  const since = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
  const { data: previousReplies } = await supabase
    .from("whatsapp_messages")
    .select("id")
    .eq("enquiry_id", enquiryRecord.id)
    .eq("is_auto_reply", true)
    .gte("created_at", since)
    .limit(1);
  if (previousReplies?.length) return;

  const sent = await clients.get(accountId)?.sendMessage(message.from, reply);
  if (sent) {
    await supabase.from("whatsapp_messages").insert({
      account_id: accountId,
      customer_id: customer.id,
      enquiry_id: enquiryRecord.id,
      remote_id: sent.id._serialized,
      direction: "outbound",
      body: reply,
      delivery_status: "sent",
      is_auto_reply: true,
      sent_at: new Date().toISOString(),
    });
  }
}

async function createClientForAccount(account) {
  if (clients.has(account.id)) return clients.get(account.id);
  const client = new Client({
    authStrategy: new LocalAuth({
      clientId: account.id,
      dataPath: process.env.WHATSAPP_SESSION_DIR || "./.whatsapp-sessions",
    }),
    puppeteer: {
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
      ],
    },
  });
  status.set(account.id, { status: "connecting", qr: null, phoneNumber: account.phone_number });
  io.emit("whatsapp-status", { accountId: account.id, ...status.get(account.id) });

  await supabase.from("whatsapp_accounts").update({ status: "connecting" }).eq("id", account.id);
  await supabase.from("whatsapp_sessions").upsert(
    { account_id: account.id, session_key: account.id, status: "connecting" },
    { onConflict: "session_key" },
  );

  client.on("qr", async (qr) => {
    const qrDataUrl = await QRCode.toDataURL(qr);
    status.set(account.id, { status: "connecting", qr: qrDataUrl, phoneNumber: account.phone_number });
    await supabase.from("whatsapp_sessions").update({ qr_payload: qr, status: "connecting", last_qr_at: new Date().toISOString() }).eq("session_key", account.id);
    io.emit("whatsapp-status", { accountId: account.id, ...status.get(account.id) });
  });

  client.on("ready", async () => {
    const info = client.info;
    const phone = normalizePhone(info?.wid?.user || info?.me?.user);
    status.set(account.id, { status: "connected", qr: null, phoneNumber: phone });
    await supabase.from("whatsapp_accounts").update({ is_active: false }).neq("id", account.id);
    await supabase.from("whatsapp_accounts").update({
      status: "connected",
      is_active: true,
      phone_number: phone,
      last_connected_at: new Date().toISOString(),
    }).eq("id", account.id);
    await supabase.from("whatsapp_sessions").update({
      status: "connected",
      qr_payload: null,
      last_authenticated_at: new Date().toISOString(),
    }).eq("session_key", account.id);
    await log(account.id, "account_connected", "info", { phone });
    io.emit("whatsapp-status", { accountId: account.id, ...status.get(account.id) });
  });

  client.on("authenticated", async () => {
    status.set(account.id, { status: "connected", qr: null, phoneNumber: account.phone_number });
    await supabase.from("whatsapp_accounts").update({ status: "connected" }).eq("id", account.id);
  });

  client.on("auth_failure", async (message) => {
    status.set(account.id, { status: "authentication_failed", qr: null, phoneNumber: account.phone_number });
    await supabase.from("whatsapp_accounts").update({ status: "authentication_failed", is_active: false }).eq("id", account.id);
    await supabase.from("whatsapp_sessions").update({ status: "authentication_failed" }).eq("session_key", account.id);
    await log(account.id, "authentication_failed", "error", { message });
    io.emit("whatsapp-status", { accountId: account.id, ...status.get(account.id) });
  });

  client.on("disconnected", async (reason) => {
    status.set(account.id, { status: "reconnecting", qr: null, phoneNumber: account.phone_number });
    await supabase.from("whatsapp_accounts").update({ status: "reconnecting", is_active: false }).eq("id", account.id);
    await supabase.from("whatsapp_sessions").update({ status: "reconnecting" }).eq("session_key", account.id);
    await log(account.id, "account_disconnected", "warn", { reason });
    io.emit("whatsapp-status", { accountId: account.id, ...status.get(account.id) });
  });

  client.on("message", (message) => {
    handleIncomingMessage(message, account.id).catch((error) => {
      log(account.id, "incoming_message_error", "error", { message: error.message }).catch(() => {});
    });
  });

  clients.set(account.id, client);
  await client.initialize();
  return client;
}

app.get("/health", (req, res) => res.json({ ok: true, accounts: clients.size }));
app.get("/status", requireServiceToken, (req, res) => res.json(Object.fromEntries(status)));

app.post("/connect", requireServiceToken, async (req, res) => {
  try {
    const account = await getAccount(req.body.accountId);
    // Start Chromium/WhatsApp initialization in the persistent bridge process.
    // Do not await client.initialize(): QR generation and browser startup can take
    // longer than a Vercel serverless request is allowed to remain open.
    createClientForAccount(account).catch(async (error) => {
      status.set(account.id, { status: "authentication_failed", qr: null, phoneNumber: account.phone_number });
      await supabase.from("whatsapp_accounts")
        .update({ status: "authentication_failed", is_active: false })
        .eq("id", account.id);
      await log(account.id, "connection_start_failed", "error", { message: error.message });
      io.emit("whatsapp-status", { accountId: account.id, ...status.get(account.id) });
    });
    res.status(202).json({ ok: true, status: status.get(account.id) || { status: "connecting" } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/disconnect", requireServiceToken, async (req, res) => {
  try {
    const accountId = req.body.accountId;
    const client = clients.get(accountId);
    if (client) {
      await client.logout();
      clients.delete(accountId);
    }
    status.set(accountId, { status: "disconnected", qr: null, phoneNumber: null });
    await supabase.from("whatsapp_accounts").update({
      status: "disconnected",
      is_active: false,
      last_disconnected_at: new Date().toISOString(),
    }).eq("id", accountId);
    await supabase.from("whatsapp_sessions").update({ status: "disconnected", qr_payload: null }).eq("session_key", accountId);
    await log(accountId, "account_disconnected", "info", {});
    io.emit("whatsapp-status", { accountId, ...status.get(accountId) });
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/send", requireServiceToken, async (req, res) => {
  try {
    const { accountId, phone, body, customerId, enquiryId } = req.body;
    if (!phone || !body) return res.status(400).json({ error: "phone and body are required" });
    await getAccount(accountId);
    const client = clients.get(accountId);
    if (!client) return res.status(409).json({ error: "WhatsApp account is not connected" });
    const normalized = normalizePhone(phone);
    const sent = await client.sendMessage(`${normalized}@c.us`, body);
    await supabase.from("whatsapp_messages").insert({
      account_id: accountId,
      customer_id: customerId || null,
      enquiry_id: enquiryId || null,
      remote_id: sent.id._serialized,
      direction: "outbound",
      body,
      delivery_status: "sent",
      sent_at: new Date().toISOString(),
    });
    res.json({ ok: true, messageId: sent.id._serialized });
  } catch (error) {
    await supabase.from("whatsapp_activity_logs").insert({
      account_id: req.body.accountId || null,
      event: "send_failed",
      level: "error",
      details: { message: error.message },
    });
    res.status(500).json({ error: error.message });
  }
});

app.post("/process-jobs", requireServiceToken, async (req, res) => {
  try {
    const now = new Date().toISOString();
    const { data: settings } = await supabase
      .from("whatsapp_global_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (!settings?.followups_enabled) return res.json({ ok: true, processed: 0 });

    const { data: jobs } = await supabase
      .from("whatsapp_followups")
      .select("*, whatsapp_customers(consent_status, normalized_phone), whatsapp_enquiries(status)")
      .eq("status", "pending")
      .lte("scheduled_at", now)
      .limit(25);

    let processed = 0;
    const hour = new Date().getHours();
    for (const job of jobs || []) {
      if (hour < settings.sending_start_hour || hour >= settings.sending_end_hour) continue;
      const customer = job.whatsapp_customers;
      const enquiry = job.whatsapp_enquiries;
      if (customer?.consent_status === "opted_out" || ["Converted", "Not Interested"].includes(enquiry?.status)) {
        await supabase.from("whatsapp_followups").update({ status: "cancelled", last_error: "Stopped by consent or enquiry status" }).eq("id", job.id);
        continue;
      }
      const client = job.account_id ? clients.get(job.account_id) : null;
      if (!client) continue;
      await supabase.from("whatsapp_followups").update({ status: "processing", attempt_count: job.attempt_count + 1 }).eq("id", job.id);
      try {
        await client.sendMessage(`${normalizePhone(customer.normalized_phone)}@c.us`, job.message);
        await supabase.from("whatsapp_followups").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", job.id);
        processed++;
      } catch (error) {
        const attemptCount = job.attempt_count + 1;
        await supabase.from("whatsapp_followups").update({
          status: attemptCount >= job.retry_limit ? "failed" : "pending",
          attempt_count: attemptCount,
          last_error: error.message,
        }).eq("id", job.id);
      }
    }
    res.json({ ok: true, processed });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/process-campaigns", requireServiceToken, async (req, res) => {
  try {
    const { data: campaigns } = await supabase
      .from("whatsapp_campaigns")
      .select("*")
      .eq("status", "running")
      .limit(20);
    let sent = 0;
    let failed = 0;
    for (const campaign of campaigns || []) {
      const client = campaign.account_id ? clients.get(campaign.account_id) : null;
      if (!client) continue;
      const { data: contacts } = await supabase
        .from("whatsapp_campaign_contacts")
        .select("*")
        .eq("campaign_id", campaign.id)
        .eq("status", "pending")
        .limit(500);
      for (const contact of contacts || []) {
        const { data: current } = await supabase
          .from("whatsapp_campaigns")
          .select("status")
          .eq("id", campaign.id)
          .maybeSingle();
        if (!current || !["running"].includes(current.status)) break;
        try {
          await client.sendMessage(`${normalizePhone(contact.normalized_phone)}@c.us`, contact.message);
          await supabase
            .from("whatsapp_campaign_contacts")
            .update({ status: "sent", sent_at: new Date().toISOString() })
            .eq("id", contact.id);
          sent++;
        } catch (error) {
          await supabase
            .from("whatsapp_campaign_contacts")
            .update({ status: "failed", error: error.message })
            .eq("id", contact.id);
          failed++;
        }
        if ((campaign.interval_seconds || 30) > 0) {
          await new Promise((resolve) => setTimeout(resolve, Math.min(campaign.interval_seconds * 1000, 60000)));
        }
      }
      const { count: pending } = await supabase
        .from("whatsapp_campaign_contacts")
        .select("*", { count: "exact", head: true })
        .eq("campaign_id", campaign.id)
        .eq("status", "pending");
      if (!pending) {
        await supabase
          .from("whatsapp_campaigns")
          .update({ status: "completed", completed_at: new Date().toISOString(), sent_contacts: sent, failed_contacts: failed })
          .eq("id", campaign.id);
      }
    }
    res.json({ ok: true, sent, failed });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

async function restoreSessions() {
  const { data: accounts } = await supabase
    .from("whatsapp_accounts")
    .select("*")
    .in("status", ["connected", "connecting", "reconnecting"]);
  for (const account of accounts || []) {
    try {
      await createClientForAccount(account);
    } catch (error) {
      await log(account.id, "session_restore_failed", "error", { message: error.message });
    }
  }
}

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`[whatsapp] service listening on port ${port}`);
  restoreSessions().catch((error) => console.error("[whatsapp] restore failed", error));
});

setInterval(async () => {
  try {
    await fetch(`http://127.0.0.1:${port}/process-jobs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${serviceToken}`,
      },
      body: "{}",
    });
  } catch (error) {
    console.error("[whatsapp] periodic follow-up job failed", error.message);
  }
}, 60 * 1000);
