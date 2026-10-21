import { useEffect, useState } from "react";
import { Box, Chip, Stack, Typography } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { subscribeToCashPriceList } from "../lib/cashPrices";
import { formatPrice } from "../lib/format";
import type { MainLabPriceItem } from "../types";

const columns: GridColDef<MainLabPriceItem>[] = [
  { field: "id_number", headerName: "id", width: 90 },
  { field: "name", headerName: "اسم التحليل", flex: 1, minWidth: 180 },
  {
    field: "main_test_name",
    headerName: "اسم التحليل الرئيسي",
    flex: 1,
    minWidth: 180,
  },
  {
    field: "price",
    headerName: "السعر",
    width: 120,
    valueFormatter: (value: number) => formatPrice(value),
  },
  { field: "containerName", headerName: "الوعاء", width: 140 },
  { field: "packId", headerName: "pack_id", width: 100 },
  {
    field: "available",
    headerName: "الحالة",
    width: 120,
    renderCell: (params) => (
      <Chip
        size="small"
        label={params.value ? "متاح" : "غير متاح"}
        color={params.value ? "success" : "default"}
      />
    ),
  },
];

export default function CashPricesPage() {
  const [items, setItems] = useState<MainLabPriceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToCashPriceList((data) => {
      setItems(data);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
          الأسعار الأساسية
        </Typography>
      </Stack>

      <Box sx={{ height: "75vh" }}>
        <DataGrid
          rows={items}
          columns={columns}
          loading={loading}
          density="compact"
          showToolbar
          slots={{ toolbar: GridToolbar }}
          initialState={{
            pagination: { paginationModel: { pageSize: 25 } },
            sorting: { sortModel: [{ field: "id_number", sort: "asc" }] },
          }}
          pageSizeOptions={[25, 50, 100]}
        />
      </Box>
    </Box>
  );
}
