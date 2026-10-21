import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase";
import type { LabRequestItem, Patient } from "../types";

const patientsCollection = collection(db, "labToLap", "global", "patients");

export function subscribeToLabPatients(
  labId: string,
  onChange: (patients: Patient[]) => void,
) {
  const q = query(patientsCollection, where("labId", "==", labId));
  return onSnapshot(q, (snapshot) => {
    const patients = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        app_version: data.app_version,
        barcode: data.barcode,
        createdAt: data.createdAt ?? null,
        delivered_at: data.delivered_at,
        delivered_by: data.delivered_by,
        patientNumber: data.id,
        labId: data.labId,
        lab_to_lab_object_id: data.lab_to_lab_object_id,
        name: data.name,
        ordered_by_name: data.ordered_by_name,
        pdf_url: data.pdf_url,
        phone: data.phone,
        result_updated_at: data.result_updated_at ?? null,
        sample_delivered: data.sample_delivered,
        status: data.status,
      } as Patient;
    });
    patients.sort((a, b) => {
      const aTime = a.createdAt?.toMillis() ?? 0;
      const bTime = b.createdAt?.toMillis() ?? 0;
      return bTime - aTime;
    });
    onChange(patients);
  });
}

export function subscribeToLabRequest(
  patientDocId: string,
  onChange: (items: LabRequestItem[]) => void,
) {
  const q = collection(
    db,
    "labToLap",
    "global",
    "patients",
    patientDocId,
    "lab_request",
  );
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as LabRequestItem,
    );
    onChange(items);
  });
}
