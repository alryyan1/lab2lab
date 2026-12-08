import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import PercentIcon from "@mui/icons-material/Percent";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import PriceItemFormDialog from "../components/PriceItemFormDialog";
import {
  applyDiscountPercent,
  createPriceItem,
  importMainLabPrices,
  subscribeToPriceList,
  updatePriceItem,
} from "../lib/labs";
import type { Lab, PriceItem, PriceItemInput } from "../types";

export default function LabPricesPage() {
  const { labId } = useParams<{ labId: string }>();
  const navigate = useNavigate();
  const theme = useTheme();
  const isTablet = useMediaQuery(theme.breakpoints.up("sm"));
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [lab, setLab] = useState<Lab | null>(null);
  const [items, setItems] = useState<PriceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PriceItem | null>(null);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(100);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{
    message: string;
    severity: "success" | "error";
  } | null>(null);
  const priceInputRefs = useRef<Map<string, HTMLInputElement>>(new Map());
  const [discountDialogOpen, setDiscountDialogOpen] = useState(false);
  const [discountPercent, setDiscountPercent] = useState("");
  const [applyingDiscount, setApplyingDiscount] = useState(false);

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

  const handleSubmit = async (input: PriceItemInput) => {
    if (!labId) return;
    if (editingItem) {
      await updatePriceItem(labId, editingItem.id, input);
    } else {
      await createPriceItem(labId, input);
    }
  };

  const handlePriceChange = (item: PriceItem, value: string) => {
    setPriceDrafts((prev) => ({ ...prev, [item.id]: value }));
  };

  const handlePriceBlur = async (item: PriceItem) => {
    if (!labId) return;
    const draft = priceDrafts[item.id];
    if (draft === undefined) return;
    const num = Number(draft);
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
    if (Number.isNaN(num) || num === item.price) return;
    setSavingIds((prev) => new Set(prev).add(item.id));
    try {
      await updatePriceItem(labId, item.id, { price: num });
      setToast({ message: "تم حفظ السعر بنجاح", severity: "success" });
    } catch (err) {
      setToast({ message: "حدث خطأ أثناء حفظ السعر", severity: "error" });
      console.error(err);
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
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

  const handleApplyDiscount = async () => {
    if (!labId) return;
    const percent = Number(discountPercent);
    if (Number.isNaN(percent) || percent <= 0 || percent >= 100) return;
    setApplyingDiscount(true);
    try {
      await applyDiscountPercent(labId, items, percent);
      setToast({ message: "تم تطبيق الخصم بنجاح", severity: "success" });
      setDiscountDialogOpen(false);
      setDiscountPercent("");
    } catch (err) {
      setToast({ message: "حدث خطأ أثناء تطبيق الخصم", severity: "error" });
      console.error(err);
    } finally {
      setApplyingDiscount(false);
    }
  };

  const sortedItems = [...items].sort((a, b) => a.id_number - b.id_number);
  const pagedItems = sortedItems.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );
  const columnCount = isDesktop ? 4 : isTablet ? 2 : 1;
  const columnSize = Math.ceil(pagedItems.length / columnCount) || 1;
  const itemColumns = Array.from({ length: columnCount }, (_, i) =>
    pagedItems.slice(i * columnSize, i * columnSize + columnSize),
  ).filter((col) => col.length > 0);

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
        <IconButton onClick={() => navigate("/labs")} sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography
          variant="h5"
          sx={{ flexGrow: 1, fontWeight: 600, fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
        >
          أسعار التحاليل {lab ? `- ${lab.name}` : ""}
        </Typography>
      </Stack>
      <Stack
        direction="row"
        sx={{ mb: 2, flexWrap: "wrap", gap: 1 }}
      >
        <Button
          variant="outlined"
          startIcon={<CloudDownloadIcon />}
          onClick={handleImportMainLabPrices}
          disabled={importing}
          sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}
        >
          استيراد الأسعار الأساسية
        </Button>
        <Button
          variant="outlined"
          startIcon={<PercentIcon />}
          onClick={() => setDiscountDialogOpen(true)}
          sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}
        >
          خصم على كل الأسعار
        </Button>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreateDialog}
          sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}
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

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Paper dir="ltr">
          <Stack
            direction="row"
            sx={{
              p: { xs: 1, sm: 2 },
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            {itemColumns.map((colItems, colIndex) => (
              <TableContainer
                key={colIndex}
                sx={{ flex: { xs: "1 1 100%", sm: 1 }, minWidth: 0 }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>اسم التحليل</TableCell>
                      <TableCell>السعر</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {colItems.map((item, index) => (
                      <TableRow key={item.id} hover>
                        <TableCell sx={{ color: "primary.main" }}>
                          {item.name}
                        </TableCell>
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            <TextField
                              type="number"
                              size="small"
                              variant="standard"
                              sx={{ width: 100 }}
                              disabled={savingIds.has(item.id)}
                              value={
                                priceDrafts[item.id] ?? String(item.price)
                              }
                              inputRef={(el: HTMLInputElement | null) => {
                                if (el)
                                  priceInputRefs.current.set(item.id, el);
                                else priceInputRefs.current.delete(item.id);
                              }}
                              onChange={(e) =>
                                handlePriceChange(item, e.target.value)
                              }
                              onFocus={(e) => e.target.select()}
                              onBlur={() => handlePriceBlur(item)}
                              onKeyDown={(e) => {
                                if (e.key !== "Enter") return;
                                e.preventDefault();
                                const next = colItems[index + 1];
                                (e.target as HTMLInputElement).blur();
                                if (next) {
                                  const nextEl = priceInputRefs.current.get(
                                    next.id,
                                  );
                                  nextEl?.focus();
                                  nextEl?.select();
                                }
                              }}
                            />
                            {savingIds.has(item.id) && (
                              <CircularProgress size={16} />
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ))}
          </Stack>
          <TablePagination
            component="div"
            count={sortedItems.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[25, 50, 100]}
          />
        </Paper>
      )}

      <PriceItemFormDialog
        open={dialogOpen}
        item={editingItem}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />

      <Dialog
        open={discountDialogOpen}
        onClose={() => setDiscountDialogOpen(false)}
      >
        <DialogTitle>خصم على كل الأسعار</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            label="نسبة الخصم %"
            type="number"
            fullWidth
            sx={{ mt: 1, minWidth: { xs: "auto", sm: 250 } }}
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDiscountDialogOpen(false)}>إلغاء</Button>
          <Button
            variant="contained"
            onClick={handleApplyDiscount}
            disabled={applyingDiscount}
            startIcon={
              applyingDiscount ? <CircularProgress size={16} /> : undefined
            }
          >
            تطبيق
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast !== null}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {toast ? (
          <Alert severity={toast.severity} onClose={() => setToast(null)}>
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}
