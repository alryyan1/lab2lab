import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  IconButton,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import PriceItemFormDialog from "../components/PriceItemFormDialog";
import { formatPrice } from "../lib/format";
import {
  createPriceItem,
  deletePriceItem,
  importMainLabPrices,
  subscribeToPriceList,
  updatePriceItem,
} from "../lib/labs";
import type { Lab, PriceItem, PriceItemInput } from "../types";

export default function LabPricesPage() {
  const { labId } = useParams<{ labId: string }>();
  const navigate = useNavigate();
  const [lab, setLab] = useState<Lab | null>(null);
  const [items, setItems] = useState<PriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PriceItem | null>(null);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (!labId) return;
    getDoc(doc(db, "labToLap", labId)).then((snap) => {
      if (snap.exists()) setLab({ id: snap.id, ...snap.data() } as Lab);
    });
  }, [labId]);

  useEffect(() => {
    if (!labId) return;
    const unsubscribe = subscribeToPriceList(labId, (data) => {
      setItems(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [labId]);

  const openCreateDialog = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  const openEditDialog = (item: PriceItem) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const handleSubmit = async (input: PriceItemInput) => {
    if (!labId) return;
    if (editingItem) {
      await updatePriceItem(labId, editingItem.id, input);
    } else {
      await createPriceItem(labId, input);
    }
  };

  const handleToggleHidden = (item: PriceItem) => {
    if (!labId) return;
    updatePriceItem(labId, item.id, { hidden: !item.hidden });
  };

  const handleDelete = (item: PriceItem) => {
    if (!labId) return;
    if (confirm(`حذف تحليل "${item.name}"؟`)) {
      deletePriceItem(labId, item.id);
    }
  };

  const handleImportMainLabPrices = async () => {
    if (!labId) return;
    if (
      !confirm(
        "استيراد الأسعار الأساسية إلى هذا المعمل؟ سيتم تحديث التحاليل المطابقة بالأسعار الأساسية الحالية.",
      )
    ) {
      return;
    }
    setImportMessage(null);
    setImportError(null);
    setImporting(true);
    try {
      const count = await importMainLabPrices(labId);
      setImportMessage(`تم استيراد ${count} تحليل بنجاح`);
    } catch (err) {
      setImportError("حدث خطأ أثناء استيراد الأسعار الأساسية");
      console.error(err);
    } finally {
      setImporting(false);
    }
  };

  const columns: GridColDef<PriceItem>[] = [
    { field: "id_number", headerName: "id", width: 90 },
    { field: "name", headerName: "اسم التحليل", flex: 1, minWidth: 200 },
    {
      field: "price",
      headerName: "السعر",
      width: 120,
      valueFormatter: (value: number) => formatPrice(value),
    },
    { field: "container_id", headerName: "container_id", width: 120 },
    { field: "pack_id", headerName: "pack_id", width: 100 },
    {
      field: "hidden",
      headerName: "مخفي",
      width: 100,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <Switch
          checked={params.row.hidden}
          onChange={() => handleToggleHidden(params.row)}
        />
      ),
    },
    {
      field: "actions",
      headerName: "إجراءات",
      width: 120,
      sortable: false,
      filterable: false,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <>
          <Tooltip title="تعديل">
            <IconButton onClick={() => openEditDialog(params.row)}>
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="حذف">
            <IconButton color="error" onClick={() => handleDelete(params.row)}>
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </>
      ),
    },
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
        <IconButton onClick={() => navigate("/labs")} sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
          أسعار التحاليل {lab ? `- ${lab.name}` : ""}
        </Typography>
        <Button
          variant="outlined"
          startIcon={<CloudDownloadIcon />}
          onClick={handleImportMainLabPrices}
          disabled={importing}
          sx={{ mr: 1 }}
        >
          استيراد الأسعار الأساسية
        </Button>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreateDialog}
        >
          إضافة تحليل
        </Button>
      </Stack>

      {importMessage && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setImportMessage(null)}>
          {importMessage}
        </Alert>
      )}
      {importError && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setImportError(null)}>
          {importError}
        </Alert>
      )}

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

      <PriceItemFormDialog
        open={dialogOpen}
        item={editingItem}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />
    </Box>
  );
}
