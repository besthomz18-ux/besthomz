export class WhatsAppServiceError extends Error {
  constructor(message, status = 503) {
    super(message);
    this.name = "WhatsAppServiceError";
    this.status = status;
  }
}

export function whatsappServiceUrl() {
  const value = process.env.WHATSAPP_SERVICE_URL?.trim();
  if (!value) {
    throw new WhatsAppServiceError(
      "WhatsApp bridge is not configured. Set WHATSAPP_SERVICE_URL in the Vercel project environment variables.",
      503,
    );
  }

  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
    return value.replace(/\/$/, "");
  } catch {
    throw new WhatsAppServiceError("WHATSAPP_SERVICE_URL must be a valid HTTP or HTTPS URL.", 503);
  }
}

export function whatsappServiceHeaders(extra = {}) {
  const token = process.env.WHATSAPP_SERVICE_TOKEN;
  if (!token) {
    throw new WhatsAppServiceError(
      "WhatsApp bridge authentication is not configured. Set WHATSAPP_SERVICE_TOKEN in Vercel and the bridge host.",
      503,
    );
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...extra,
  };
}

export async function callWhatsAppService(path, options = {}) {
  const url = whatsappServiceUrl();
  const headers = whatsappServiceHeaders(options.headers);
  let response;
  try {
    response = await fetch(`${url}${path}`, {
      ...options,
      headers,
      cache: "no-store",
      signal: options.signal || AbortSignal.timeout(12000),
    });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    throw new WhatsAppServiceError(
      timedOut
        ? "WhatsApp bridge timed out. Check that the bridge is running and reachable."
        : "Could not reach the WhatsApp bridge. Check WHATSAPP_SERVICE_URL and the bridge host.",
      timedOut ? 504 : 502,
    );
  }

  const contentType = response.headers.get("content-type") || "unknown content type";
  const rawBody = await response.text();
  let data;
  try {
    data = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    const preview = rawBody.replace(/\s+/g, " ").slice(0, 180);
    throw new WhatsAppServiceError(
      `WhatsApp bridge returned non-JSON content (HTTP ${response.status}, ${contentType}). Check that WHATSAPP_SERVICE_URL points to the bridge service, not the BestHomz website. Response: ${preview || "[empty body]"}`,
      response.status >= 500 ? 502 : 502,
    );
  }

  if (!response.ok) {
    throw new WhatsAppServiceError(
      data.error || `WhatsApp bridge returned HTTP ${response.status}.`,
      response.status >= 500 ? 502 : response.status,
    );
  }
  return data;
}
