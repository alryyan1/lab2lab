import type { Timestamp } from "firebase/firestore";

export function formatDate(timestamp: Timestamp | null) {
  if (!timestamp) return "-";
  return timestamp.toDate().toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatPrice(value: number | null | undefined) {
  if (value === null || value === undefined) return "-";
  return value.toLocaleString("en-US");
}
