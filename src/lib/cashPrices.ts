import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "../firebase";
import type { MainLabPriceItem } from "../types";

const mainLabPricesCollection = collection(db, "main-lab-prices");

export function subscribeToCashPriceList(
  onChange: (items: MainLabPriceItem[]) => void,
) {
  const q = query(mainLabPricesCollection, orderBy("name", "asc"));
  return onSnapshot(q, (snapshot) => {
    const items = snapshot.docs.map((d) => {
      const data = d.data();
      const container = data.container ?? {};
      return {
        id: d.id,
        id_number: data.id,
        name: data.name,
        main_test_name: data.main_test_name,
        price: data.price,
        available: data.available,
        containerId: data.container_id ?? container.id,
        containerName: data.container_name ?? container.container_name,
        packId: data.pack_id,
        isSpecialTest: data.is_special_test,
        divided: data.divided,
        hideUnit: data.hide_unit,
        allowSorting: data.allow_sorting,
        pageBreak: data.pageBreak,
      } as MainLabPriceItem;
    });
    onChange(items);
  });
}
