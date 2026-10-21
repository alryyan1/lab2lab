export interface WhatsAppTextPayload {
  type: "text";
  to: string;
  text: string;
  previewUrl?: boolean;
}

export interface WhatsAppTemplatePayload {
  type: "template";
  to: string;
  templateName: string;
  languageCode: string;
  components?: unknown[];
}

export interface WhatsAppImagePayload {
  type: "image";
  to: string;
  link: string;
  caption?: string;
}

export interface WhatsAppDocumentPayload {
  type: "document";
  to: string;
  link: string;
  filename?: string;
  caption?: string;
}

export interface WhatsAppLocationPayload {
  type: "location";
  to: string;
  latitude: number;
  longitude: number;
  name?: string;
  address?: string;
}

export type WhatsAppSendPayload =
  | WhatsAppTextPayload
  | WhatsAppTemplatePayload
  | WhatsAppImagePayload
  | WhatsAppDocumentPayload
  | WhatsAppLocationPayload;

export interface WhatsAppConfig {
  token: string;
  phoneNumberId: string;
  apiVersion: string;
}

function normalizeRecipient(to: string): string {
  return to.replace(/[^\d]/g, "");
}

function buildMessageBody(payload: WhatsAppSendPayload): Record<string, unknown> {
  const base = {
    messaging_product: "whatsapp",
    to: normalizeRecipient(payload.to),
  };

  switch (payload.type) {
    case "text":
      return {
        ...base,
        type: "text",
        text: { body: payload.text, preview_url: payload.previewUrl ?? false },
      };
    case "template":
      return {
        ...base,
        type: "template",
        template: {
          name: payload.templateName,
          language: { code: payload.languageCode },
          ...(payload.components ? { components: payload.components } : {}),
        },
      };
    case "image":
      return {
        ...base,
        type: "image",
        image: {
          link: payload.link,
          ...(payload.caption ? { caption: payload.caption } : {}),
        },
      };
    case "document":
      return {
        ...base,
        type: "document",
        document: {
          link: payload.link,
          ...(payload.filename ? { filename: payload.filename } : {}),
          ...(payload.caption ? { caption: payload.caption } : {}),
        },
      };
    case "location":
      return {
        ...base,
        type: "location",
        location: {
          latitude: payload.latitude,
          longitude: payload.longitude,
          ...(payload.name ? { name: payload.name } : {}),
          ...(payload.address ? { address: payload.address } : {}),
        },
      };
  }
}

export async function sendWhatsAppMessage(
  payload: WhatsAppSendPayload,
  config: WhatsAppConfig,
): Promise<unknown> {
  const url = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(buildMessageBody(payload)),
  });

  const data = await response.json();
  if (!response.ok) {
    const message =
      (data as { error?: { message?: string } })?.error?.message ??
      `WhatsApp API error (${response.status})`;
    throw new Error(message);
  }
  return data;
}
