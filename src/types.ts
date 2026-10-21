import type { Timestamp } from "firebase/firestore";

export interface Lab {
  id: string;
  address: string;
  available: boolean;
  createdAt: Timestamp | null;
  isApproved: boolean;
  isOnline: boolean;
  lastSeen: Timestamp | null;
  name: string;
  order: number;
  ownerUserName: string;
  password: string;
  phone: string;
  whatsApp: string;
}

export type LabInput = Omit<Lab, "id" | "createdAt" | "lastSeen" | "isOnline">;

export interface PriceItem {
  id: string;
  container_id: number;
  hidden: boolean;
  id_number: number;
  name: string;
  pack_id: number;
  price: number;
}

export type PriceItemInput = Omit<PriceItem, "id">;

export interface MainLabPriceItem {
  id: string;
  id_number: number;
  name: string;
  main_test_name: string;
  price: number;
  available: boolean;
  containerId: number;
  containerName: string;
  packId: number;
  isSpecialTest: boolean;
  divided: boolean;
  hideUnit: boolean;
  allowSorting: boolean;
  pageBreak: boolean;
}

export interface Patient {
  id: string;
  app_version: string;
  barcode: string;
  createdAt: Timestamp | null;
  delivered_at: string;
  delivered_by: string;
  patientNumber: number;
  labId: string;
  lab_to_lab_object_id: string;
  name: string;
  ordered_by_name: string;
  pdf_url: string;
  phone: string;
  result_updated_at: Timestamp | null;
  sample_delivered: boolean;
  status: string;
}

export interface LabRequestItem {
  id: string;
  container_id: number;
  createdAt: Timestamp | null;
  name: string;
  price: number;
  testId: string;
}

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

export interface SmsSendPayload {
  to: string;
  message: string;
  isOtp?: boolean;
  sender?: string;
}

export interface SmsSendResult {
  success: boolean;
  providerId?: string | null;
  error?: string;
  raw?: unknown;
}

export type TemplateChannel = "sms" | "whatsapp";

export interface MessageTemplate {
  id: string;
  channel: TemplateChannel;
  name: string;
  body: string;
  variables: string[];
  whatsappTemplateName: string;
  whatsappLanguageCode: string;
  active: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type MessageTemplateInput = Omit<
  MessageTemplate,
  "id" | "createdAt" | "updatedAt"
>;
