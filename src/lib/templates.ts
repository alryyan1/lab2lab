import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import type { MessageTemplate, MessageTemplateInput } from "../types";

function templatesCollection(labId: string) {
  return collection(db, "labToLap", labId, "templates");
}

export function subscribeToTemplates(
  labId: string,
  onChange: (templates: MessageTemplate[]) => void,
) {
  const q = query(templatesCollection(labId), orderBy("name", "asc"));
  return onSnapshot(q, (snapshot) => {
    const templates = snapshot.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as MessageTemplate,
    );
    onChange(templates);
  });
}

export function createTemplate(labId: string, input: MessageTemplateInput) {
  return addDoc(templatesCollection(labId), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export function updateTemplate(
  labId: string,
  templateId: string,
  input: Partial<MessageTemplateInput>,
) {
  return updateDoc(doc(templatesCollection(labId), templateId), {
    ...input,
    updatedAt: serverTimestamp(),
  });
}

export function deleteTemplate(labId: string, templateId: string) {
  return deleteDoc(doc(templatesCollection(labId), templateId));
}

const VARIABLE_PATTERN = /{{\s*([\w؀-ۿ]+)\s*}}/g;

export function extractVariables(body: string): string[] {
  const found = new Set<string>();
  for (const match of body.matchAll(VARIABLE_PATTERN)) {
    found.add(match[1]);
  }
  return Array.from(found);
}

export function resolveTemplateBody(
  body: string,
  values: Record<string, string>,
): string {
  return body.replace(
    VARIABLE_PATTERN,
    (_match, name: string) => values[name] ?? "",
  );
}
