import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Stack,
  Switch,
  TextField,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import type { PriceItem, PriceItemInput } from "../types";

interface PriceItemFormDialogProps {
  open: boolean;
  item: PriceItem | null;
  onClose: () => void;
  onSubmit: (input: PriceItemInput) => Promise<void>;
}

const emptyForm: PriceItemInput = {
  name: "",
  id_number: 0,
  container_id: 0,
  pack_id: 0,
  price: 0,
  hidden: false,
};

export default function PriceItemFormDialog({
  open,
  item,
  onClose,
  onSubmit,
}: PriceItemFormDialogProps) {
  const [form, setForm] = useState<PriceItemInput>(emptyForm);
  const [saving, setSaving] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (open) {
      setForm(
        item
          ? {
              name: item.name,
              id_number: item.id_number,
              container_id: item.container_id,
              pack_id: item.pack_id,
              price: item.price,
              hidden: item.hidden,
            }
          : emptyForm,
      );
    }
  }, [open, item]);

  const handleChange =
    (field: keyof PriceItemInput) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value =
        field === "hidden"
          ? e.target.checked
          : field === "name"
            ? e.target.value
            : Number(e.target.value);
      setForm((prev) => ({ ...prev, [field]: value }));
    };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {item ? "تعديل تحليل" : "إضافة تحليل جديد"}
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="اسم التحليل"
            value={form.name}
            onChange={handleChange("name")}
            fullWidth
            autoFocus
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="رقم التحليل (id)"
              type="number"
              value={form.id_number}
              onChange={handleChange("id_number")}
              fullWidth
            />
            <TextField
              label="السعر"
              type="number"
              value={form.price}
              onChange={handleChange("price")}
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="container_id"
              type="number"
              value={form.container_id}
              onChange={handleChange("container_id")}
              fullWidth
            />
            <TextField
              label="pack_id"
              type="number"
              value={form.pack_id}
              onChange={handleChange("pack_id")}
              fullWidth
            />
          </Stack>
          <FormControlLabel
            control={
              <Switch checked={form.hidden} onChange={handleChange("hidden")} />
            }
            label="مخفي (hidden)"
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>إلغاء</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={saving || !form.name}
        >
          حفظ
        </Button>
      </DialogActions>
    </Dialog>
  );
}
