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
import type { Lab, LabInput } from "../types";

interface LabFormDialogProps {
  open: boolean;
  lab: Lab | null;
  onClose: () => void;
  onSubmit: (input: LabInput) => Promise<void>;
}

const emptyForm: LabInput = {
  name: "",
  address: "",
  ownerUserName: "",
  phone: "",
  whatsApp: "",
  password: "",
  order: 0,
  available: true,
  isApproved: true,
};

export default function LabFormDialog({
  open,
  lab,
  onClose,
  onSubmit,
}: LabFormDialogProps) {
  const [form, setForm] = useState<LabInput>(emptyForm);
  const [saving, setSaving] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (open) {
      setForm(
        lab
          ? {
              name: lab.name ?? "",
              address: lab.address ?? "",
              ownerUserName: lab.ownerUserName ?? "",
              phone: lab.phone ?? "",
              whatsApp: lab.whatsApp ?? "",
              password: lab.password ?? "",
              order: lab.order ?? 0,
              available: lab.available ?? true,
              isApproved: lab.isApproved ?? false,
            }
          : emptyForm,
      );
    }
  }, [open, lab]);

  const handleChange =
    (field: keyof LabInput) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value =
        field === "order"
          ? Number(e.target.value)
          : field === "available" || field === "isApproved"
            ? e.target.checked
            : e.target.value;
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
        {lab ? "تعديل المعمل" : "إضافة معمل جديد"}
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="اسم المعمل"
            value={form.name}
            onChange={handleChange("name")}
            fullWidth
            autoFocus
          />
          <TextField
            label="العنوان"
            value={form.address}
            onChange={handleChange("address")}
            fullWidth
          />
          <TextField
            label="اسم المالك"
            value={form.ownerUserName}
            onChange={handleChange("ownerUserName")}
            fullWidth
          />
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="الهاتف"
              value={form.phone}
              onChange={handleChange("phone")}
              fullWidth
            />
            <TextField
              label="واتساب"
              value={form.whatsApp}
              onChange={handleChange("whatsApp")}
              fullWidth
            />
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
            <TextField
              label="كلمة المرور"
              value={form.password}
              onChange={handleChange("password")}
              fullWidth
            />
            <TextField
              label="الترتيب"
              type="number"
              value={form.order}
              onChange={handleChange("order")}
              fullWidth
            />
          </Stack>
          <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
            <FormControlLabel
              control={
                <Switch
                  checked={form.available}
                  onChange={handleChange("available")}
                />
              }
              label="متاح (مفعّل)"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={form.isApproved}
                  onChange={handleChange("isApproved")}
                />
              }
              label="معتمد"
            />
          </Stack>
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
