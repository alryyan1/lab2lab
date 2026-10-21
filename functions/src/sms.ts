export interface SmsSendPayload {
  to: string;
  message: string;
  isOtp?: boolean;
  sender?: string;
}

export interface SmsConfig {
  baseUrl: string;
  endpoint: string;
  apiKey: string;
  defaultSender: string;
}

export interface SmsSendResult {
  success: boolean;
  providerId?: string | null;
  error?: string;
  raw?: unknown;
}

function buildUrl(config: SmsConfig): string {
  const base = config.baseUrl.replace(/\/+$/, "");
  const endpoint = "/" + config.endpoint.replace(/^\/+/, "");
  return base + endpoint;
}

export async function sendSmsMessage(
  payload: SmsSendPayload,
  config: SmsConfig,
): Promise<SmsSendResult> {
  const sender = payload.sender || config.defaultSender;
  const messageData: Record<string, unknown> = {
    to: payload.to,
    message: payload.message,
  };
  if (payload.isOtp) messageData.is_otp = true;

  const response = await fetch(buildUrl(config), {
    method: "POST",
    headers: {
      "X-API-KEY": config.apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ sender, messages: [messageData] }),
  });

  let json: unknown = null;
  try {
    json = await response.json();
  } catch {
    // non-JSON body, fall through with json = null
  }
  const record = (json ?? {}) as Record<string, unknown>;

  const status = typeof record.status === "string" ? record.status.toLowerCase() : "";
  if (status === "failed" || !response.ok) {
    const error =
      (record.detail as string | undefined) ??
      (record.message as string | undefined) ??
      `Airtel SMS error (${response.status})`;
    return { success: false, error, raw: json };
  }

  const results = record.results as Array<Record<string, unknown>> | undefined;
  let providerId: string | null = null;
  let success: boolean;

  if (Array.isArray(results) && results.length > 0) {
    const first = results[0];
    providerId =
      (first.apiMsgId as string | undefined) ?? (first.message_id as string | undefined) ?? null;
    const msgStatus = String(first.status ?? "sent").toLowerCase();
    success = ["sent", "queued", "delivered", "success", "ok"].includes(msgStatus);
  } else {
    providerId =
      (record.apiMsgId as string | undefined) ?? (record.message_id as string | undefined) ?? null;
    const overall = status || "completed";
    success = ["completed", "success", "ok"].includes(overall);
  }

  return { success, providerId, raw: json };
}
