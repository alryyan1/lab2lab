import { httpsCallable } from "firebase/functions";
import { functions } from "../firebase";
import type { SmsSendPayload, SmsSendResult } from "../types";

const sendSmsCallable = httpsCallable<SmsSendPayload, SmsSendResult>(
  functions,
  "sendSms",
);

export function sendSms(payload: SmsSendPayload) {
  return sendSmsCallable(payload);
}
