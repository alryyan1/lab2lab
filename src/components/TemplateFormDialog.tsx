import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { extractVariables } from "../lib/templates";
import type {
  MessageTemplate,
  MessageTemplateInput,
  TemplateChannel,
} from "../types";

interface TemplateFormDialogProps {
  open: boolean;
  template: MessageTemplate | null;
  onClose: () => void;
  onSubmit: (input: MessageTemplateInput) => Promise<void>;
}

const channelLabels: Record<TemplateChannel, string> = {
  sms: "SMS",
  whatsapp: "واتساب (قالب معتمد)",
};

const emptyForm: MessageTemplateInput = {
  channel: "sms",
  name: "",
  body: "",
  variables: [],
  whatsappTemplateName: "",
  whatsappLanguageCode: "ar",
  active: true,
};

export default function TemplateFormDialog({
  open,
  template,
  onClose,
  onSubmit,
}: TemplateFormDialogProps) {
  const [form, setForm] = useState<MessageTemplateInput>(emptyForm);
  const [saving, setSaving] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (open) {
      setForm(
        template
          ? {
              channel: template.channel,
              name: template.name,
              body: template.body,
              variables: template.variables ?? [],
              whatsappTemplateName: template.whatsappTemplateName ?? "",
              whatsappLanguageCode: template.whatsappLanguageCode || "ar",
              active: template.active ?? true,
            }
          : emptyForm,
      );
    }
  }, [open, template]);

  const detectedVariables = extractVariables(form.body);

  const handleBodyChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      body: value,
      variables: extractVariables(value),
    }));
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

  const canSave =
    form.name.trim().length > 0 &&
    form.body.trim().length > 0 &&
    (form.channel === "sms" || form.whatsappTemplateName.trim().length > 0);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {template ? "تعديل قالب" : "إضافة قالب جديد"}
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            select
            label="نوع القناة"
            value={form.channel}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                channel: e.target.value as TemplateChannel,
              }))
            }
            fullWidth
            disabled={!!template}
          >
            {Object.entries(channelLabels).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="اسم القالب (للعرض الداخلي)"
            value={form.name}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, name: e.target.value }))
            }
            fullWidth
            autoFocus
          />

          {form.channel === "whatsapp" && (
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="اسم القالب المعتمد على Meta"
                value={form.whatsappTemplateName}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    whatsappTemplateName: e.target.value,
                  }))
                }
                fullWidth
                helperText="يجب أن يطابق اسم القالب المعتمد في واتساب"
              />
              <TextField
                label="رمز اللغة"
                value={form.whatsappLanguageCode}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    whatsappLanguageCode: e.target.value,
                  }))
                }
                fullWidth
              />
            </Stack>
          )}

          <TextField
            label={
              form.channel === "sms"
                ? "نص الرسالة"
                : "نص القالب (للمعاينة الداخلية فقط)"
            }
            value={form.body}
            onChange={(e) => handleBodyChange(e.target.value)}
            multiline
            minRows={4}
            fullWidth
            helperText="استخدم {{اسم_المتغير}} لإدراج قيم متغيرة عند الإرسال، مثال: مرحباً {{name}}"
          />

          <Stack spacing={1}>
            <Typography variant="caption" color="text.secondary">
              المتغيرات المكتشفة
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
              {detectedVariables.length === 0 && (
                <Typography variant="caption" color="text.secondary">
                  لا توجد متغيرات
                </Typography>
              )}
              {detectedVariables.map((variable) => (
                <Chip key={variable} size="small" label={variable} />
              ))}
            </Stack>
          </Stack>

          {form.channel === "whatsapp" && (
            <Alert severity="info">
              يجب أن يكون القالب معتمداً مسبقاً من واتساب Cloud API بنفس ترتيب
              المتغيرات المدخلة هنا.
            </Alert>
          )}

          <FormControlLabel
            control={
              <Switch
                checked={form.active}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, active: e.target.checked }))
                }
              />
            }
            label="مفعّل"
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>إلغاء</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={saving || !canSave}
        >
          حفظ
        </Button>
      </DialogActions>
    </Dialog>
  );
}
