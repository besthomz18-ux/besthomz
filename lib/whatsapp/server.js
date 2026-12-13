export function whatsappServiceUrl() {
  return (process.env.WHATSAPP_SERVICE_URL || "http://127.0.0.1:3200").replace(/\/$/, "");
}

export function whatsappServiceHeaders(extra = {}) {
  const token = process.env.WHATSAPP_SERVICE_TOKEN;
  if (!token) throw new Error("WHATSAPP_SERVICE_TOKEN is not configured");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...extra,
  };
}

export async function callWhatsAppService(path, options = {}) {
  const response = await fetch(`${whatsappServiceUrl()}${path}`, {
    ...options,
    headers: whatsappServiceHeaders(options.headers),
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({ error: "Invalid service response" }));
  if (!response.ok) {
    throw new Error(data.error || `WhatsApp service returned ${response.status}`);
  }
  return data;
}

