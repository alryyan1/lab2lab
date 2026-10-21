import { HttpsError, onCall } from "firebase-functions/v2/https";
import { defineSecret, defineString } from "firebase-functions/params";
import { sendWhatsAppMessage, type WhatsAppSendPayload } from "./whatsapp";
import { sendSmsMessage, type SmsSendPayload } from "./sms";

const WHATSAPP_TOKEN = defineSecret("WHATSAPP_TOKEN");
const WHATSAPP_PHONE_NUMBER_ID = defineString("WHATSAPP_PHONE_NUMBER_ID");
const WHATSAPP_API_VERSION = defineString("WHATSAPP_API_VERSION", {
  default: "v25.0",
});

const AIRTEL_SMS_API_KEY = defineSecret("AIRTEL_SMS_API_KEY");
const AIRTEL_SMS_BASE_URL = defineString("AIRTEL_SMS_BASE_URL", {
  default: "https://www.airtel.sd",
});
const AIRTEL_SMS_ENDPOINT = defineString("AIRTEL_SMS_ENDPOINT", {
  default: "/api/rest_send_sms/",
});
const AIRTEL_SMS_SENDER = defineString("AIRTEL_SMS_SENDER", {
  default: "Jawda",
});

// Kept in sync with src/config/allowedEmails.ts in the frontend app.
const ALLOWED_EMAILS = ["alryyan.dev@gmail.com", "tsabef@gmail.com"];

function isWhatsAppSendPayload(data: unknown): data is WhatsAppSendPayload {
  if (!data || typeof data !== "object") return false;
  const payload = data as Record<string, unknown>;
  if (typeof payload.to !== "string" || !payload.to) return false;

  switch (payload.type) {
    case "text":
      return typeof payload.text === "string" && payload.text.length > 0;
    case "template":
      return (
        typeof payload.templateName === "string" &&
        typeof payload.languageCode === "string"
      );
    case "image":
    case "document":
      return typeof payload.link === "string" && payload.link.length > 0;
    case "location":
      return (
        typeof payload.latitude === "number" &&
        typeof payload.longitude === "number"
      );
    default:
      return false;
  }
}

export const sendWhatsApp = onCall(
  { secrets: [WHATSAPP_TOKEN], region: "us-central1" },
  async (request) => {
    const email = request.auth?.token?.email;
    if (!email || !ALLOWED_EMAILS.includes(email)) {
      throw new HttpsError(
        "permission-denied",
        "غير مصرح لك بإرسال رسائل واتساب",
      );
    }

    if (!isWhatsAppSendPayload(request.data)) {
      throw new HttpsError("invalid-argument", "بيانات الرسالة غير مكتملة");
    }

    try {
      return await sendWhatsAppMessage(request.data, {
        token: WHATSAPP_TOKEN.value(),
        phoneNumberId: WHATSAPP_PHONE_NUMBER_ID.value(),
        apiVersion: WHATSAPP_API_VERSION.value(),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "فشل إرسال رسالة واتساب";
      throw new HttpsError("internal", message);
    }
  },
);

function isSmsSendPayload(data: unknown): data is SmsSendPayload {
  if (!data || typeof data !== "object") return false;
  const payload = data as Record<string, unknown>;
  return (
    typeof payload.to === "string" &&
    payload.to.length > 0 &&
    typeof payload.message === "string" &&
    payload.message.length > 0
  );
}

export const sendSms = onCall(
  { secrets: [AIRTEL_SMS_API_KEY], region: "us-central1" },
  async (request) => {
    const email = request.auth?.token?.email;
    if (!email || !ALLOWED_EMAILS.includes(email)) {
      throw new HttpsError(
        "permission-denied",
        "غير مصرح لك بإرسال رسائل SMS",
      );
    }

    if (!isSmsSendPayload(request.data)) {
      throw new HttpsError("invalid-argument", "بيانات الرسالة غير مكتملة");
    }

    const result = await sendSmsMessage(request.data, {
      baseUrl: AIRTEL_SMS_BASE_URL.value(),
      endpoint: AIRTEL_SMS_ENDPOINT.value(),
      apiKey: AIRTEL_SMS_API_KEY.value(),
      defaultSender: AIRTEL_SMS_SENDER.value(),
    });

    if (!result.success) {
      throw new HttpsError("internal", result.error ?? "فشل إرسال رسالة SMS");
    }

    return result;
  },
);
