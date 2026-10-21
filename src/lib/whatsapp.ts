import { httpsCallable } from "firebase/functions";
import { functions } from "../firebase";
import type {
  WhatsAppDocumentPayload,
  WhatsAppImagePayload,
  WhatsAppLocationPayload,
  WhatsAppSendPayload,
  WhatsAppTemplatePayload,
  WhatsAppTextPayload,
} from "../types";

const sendWhatsAppCallable = httpsCallable(functions, "sendWhatsApp");

function callSend(payload: WhatsAppSendPayload) {
  return sendWhatsAppCallable(payload);
}

export function sendWhatsAppText(payload: Omit<WhatsAppTextPayload, "type">) {
  return callSend({ type: "text", ...payload });
}

export function sendWhatsAppTemplate(
  payload: Omit<WhatsAppTemplatePayload, "type">,
) {
  return callSend({ type: "template", ...payload });
}

export function sendWhatsAppImage(
  payload: Omit<WhatsAppImagePayload, "type">,
) {
  return callSend({ type: "image", ...payload });
}

export function sendWhatsAppDocument(
  payload: Omit<WhatsAppDocumentPayload, "type">,
) {
  return callSend({ type: "document", ...payload });
}

export function sendWhatsAppLocation(
  payload: Omit<WhatsAppLocationPayload, "type">,
) {
  return callSend({ type: "location", ...payload });
}
