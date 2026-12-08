import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { resolveTemplateBody } from "../lib/templates";
import { sendSms } from "../lib/sms";
import { sendWhatsAppTemplate } from "../lib/whatsapp";
import type { Lab, MessageTemplate } from "../types";

interface TemplateSendDialogProps {
  template: MessageTemplate | null;
  lab: Lab | null;
  onClose: () => void;
}

export default function TemplateSendDialog({
  template,
  lab,
  onClose,
}: TemplateSendDialogProps) {
  const [to, setTo] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (!template || !lab) return;
    setTo(
      (template.channel === "whatsapp" ? lab.whatsApp : lab.phone) ||
        lab.phone ||
        "",
    );
    setValues({});
    setError(null);
    setSuccess(false);
  }, [template, lab]);

  if (!template || !lab) return null;

  const resolvedBody = resolveTemplateBody(template.body, values);

  const handleSend = async () => {
    if (!to.trim()) {
      setError("رقم الهاتف مطلوب");
      return;
    }
    setSending(true);
    setError(null);
    try {
      if (template.channel === "sms") {
        await sendSms({ to, message: resolvedBody });
      } else {
        const components =
          template.variables.length > 0
            ? [
                {
                  type: "body",
                  parameters: template.variables.map((variable) => ({
                    type: "text",
                    text: values[variable] ?? "",
                  })),
                },
              ]
            : undefined;
        await sendWhatsAppTemplate({
          to,
          templateName: template.whatsappTemplateName,
          languageCode: template.whatsappLanguageCode || "ar",
          components,
        });
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل إرسال الرسالة");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={!!template} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span>
          إرسال قالب "{template.name}" - {lab.name}
        </span>
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">تم إرسال الرسالة بنجاح</Alert>}

          <TextField
            label="رقم الهاتف (مع رمز الدولة)"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            fullWidth
          />

          {template.variables.length > 0 && (
            <Stack spacing={1.5}>
              <Typography variant="caption" color="text.secondary">
                قيم المتغيرات
              </Typography>
              {template.variables.map((variable) => (
                <TextField
                  key={variable}
                  label={variable}
                  value={values[variable] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({
                      ...prev,
                      [variable]: e.target.value,
                    }))
                  }
                  fullWidth
                  size="small"
                />
              ))}
            </Stack>
          )}

          <Divider />

          <Stack spacing={0.5}>
            <Typography variant="caption" color="text.secondary">
              معاينة الرسالة
            </Typography>
            <Typography
              variant="body2"
              sx={{ whiteSpace: "pre-wrap", p: 1.5, bgcolor: "action.hover", borderRadius: 1 }}
            >
              {resolvedBody || "—"}
            </Typography>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>إغلاق</Button>
        <Button
          variant="contained"
          onClick={handleSend}
          disabled={sending || !to.trim()}
        >
          {sending ? "جاري الإرسال..." : "إرسال"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
