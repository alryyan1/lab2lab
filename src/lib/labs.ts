import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import type { Lab, LabInput, PriceItem, PriceItemInput } from "../types";

const labsCollection = collection(db, "labToLap");

export function subscribeToLabs(onChange: (labs: Lab[]) => void) {
  const q = query(labsCollection, orderBy("order", "asc"));
  return onSnapshot(q, (snapshot) => {
    const labs = snapshot.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Lab,
    );
    onChange(labs);
  });
}

export function createLab(input: LabInput) {
  return addDoc(labsCollection, {
    ...input,
    isOnline: false,
    createdAt: serverTimestamp(),
    lastSeen: serverTimestamp(),
  });
}

export function updateLab(labId: string, input: Partial<LabInput>) {
  return updateDoc(doc(labsCollection, labId), { ...input });
}

export function setLabAvailability(labId: string, available: boolean) {
  return updateDoc(doc(labsCollection, labId), { available });
}

function priceListCollection(labId: string) {
  return collection(db, "labToLap", labId, "pricelist");
}

export function subscribeToPriceList(
  labId: string,
  onChange: (items: PriceItem[]) => void,
) {
  const q = query(priceListCollection(labId), orderBy("name", "asc"));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        container_id: data.container_id,
        hidden: data.hidden,
        id_number: data.id,
        name: data.name,
        pack_id: data.pack_id,
        price: data.price,
      } as PriceItem;
    });
    onChange(items);
  });
}

export function createPriceItem(labId: string, input: PriceItemInput) {
  const { id_number, ...rest } = input;
  return addDoc(priceListCollection(labId), { ...rest, id: id_number });
}

export function updatePriceItem(
  labId: string,
  itemId: string,
  input: Partial<PriceItemInput>,
) {
  const { id_number, ...rest } = input;
  const data: Record<string, unknown> = { ...rest };
  if (id_number !== undefined) data.id = id_number;
  return updateDoc(doc(priceListCollection(labId), itemId), data);
}

export function deletePriceItem(labId: string, itemId: string) {
  return deleteDoc(doc(priceListCollection(labId), itemId));
}

export async function applyDiscountPercent(
  labId: string,
  items: PriceItem[],
  percent: number,
) {
  const target = priceListCollection(labId);
  const batchSize = 450;
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = writeBatch(db);
    for (const item of items.slice(i, i + batchSize)) {
      const newPrice = Math.round(item.price * (1 - percent / 100));
      batch.update(doc(target, item.id), { price: newPrice });
    }
    await batch.commit();
  }
}

const mainLabPricesCollection = collection(db, "main-lab-prices");

export async function importMainLabPrices(labId: string) {
  const snapshot = await getDocs(mainLabPricesCollection);
  const target = priceListCollection(labId);
  const docs = snapshot.docs;
  const batchSize = 450;
  for (let i = 0; i < docs.length; i += batchSize) {
    const batch = writeBatch(db);
    for (const d of docs.slice(i, i + batchSize)) {
      const data = d.data();
      const container = data.container ?? {};
      batch.set(doc(target, d.id), {
        id: data.id,
        name: data.name,
        price: data.price,
        container_id: data.container_id ?? container.id,
        pack_id: data.pack_id,
        hidden: data.available === false,
      });
    }
    await batch.commit();
  }
  return docs.length;
}

export async function getLabTestCount(labId: string) {
  const snapshot = await getCountFromServer(priceListCollection(labId));
  return snapshot.data().count;
}

const patientsCollection = collection(db, "labToLap", "global", "patients");

export async function getLabPatientCount(labId: string) {
  const q = query(patientsCollection, where("labId", "==", labId));
  const snapshot = await getCountFromServer(q);
  return snapshot.data().count;
}
