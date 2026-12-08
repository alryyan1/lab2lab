import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import {
  sendWhatsAppDocument,
  sendWhatsAppImage,
  sendWhatsAppLocation,
  sendWhatsAppTemplate,
  sendWhatsAppText,
} from "../lib/whatsapp";
import type { Patient } from "../types";

type MessageType = "text" | "document" | "image" | "template" | "location";

const typeLabels: Record<MessageType, string> = {
  text: "رسالة نصية",
  document: "ملف PDF",
  image: "صورة",
  template: "قالب معتمد",
  location: "موقع",
};

interface WhatsAppSendDialogProps {
  patient: Patient | null;
  onClose: () => void;
}

export default function WhatsAppSendDialog({
  patient,
  onClose,
}: WhatsAppSendDialogProps) {
  const [type, setType] = useState<MessageType>("document");
  const [to, setTo] = useState("");
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [filename, setFilename] = useState("");
  const [caption, setCaption] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [languageCode, setLanguageCode] = useState("ar");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locationName, setLocationName] = useState("");
  const [address, setAddress] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (!patient) return;
    setTo(patient.phone ?? "");
    setError(null);
    setSuccess(false);
    if (patient.pdf_url) {
      setType("document");
      setLink(patient.pdf_url);
      setFilename(`${patient.name || "result"}.pdf`);
    } else {
      setType("text");
      setLink("");
      setFilename("");
    }
    setText("");
    setCaption("");
    setTemplateName("");
    setLanguageCode("ar");
    setLatitude("");
    setLongitude("");
    setLocationName("");
    setAddress("");
  }, [patient]);

  const handleSend = async () => {
    if (!to) {
      setError("رقم الهاتف مطلوب");
      return;
    }
    setSending(true);
    setError(null);
    try {
      switch (type) {
        case "text":
          await sendWhatsAppText({ to, text });
          break;
        case "document":
          await sendWhatsAppDocument({ to, link, filename, caption });
          break;
        case "image":
          await sendWhatsAppImage({ to, link, caption });
          break;
        case "template":
          await sendWhatsAppTemplate({ to, templateName, languageCode });
          break;
        case "location":
          await sendWhatsAppLocation({
            to,
            latitude: Number(latitude),
            longitude: Number(longitude),
            name: locationName,
            address,
          });
          break;
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل إرسال الرسالة");
    } finally {
      setSending(false);
    }
  };

  const canSend = (() => {
    if (!to) return false;
    switch (type) {
      case "text":
        return text.trim().length > 0;
      case "document":
      case "image":
        return link.trim().length > 0;
      case "template":
        return templateName.trim().length > 0 && languageCode.trim().length > 0;
      case "location":
        return latitude.trim().length > 0 && longitude.trim().length > 0;
      default:
        return false;
    }
  })();

  return (
    <Dialog open={!!patient} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        إرسال واتساب - {patient?.name}
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">تم إرسال الرسالة بنجاح</Alert>}

          <TextField
            select
            label="نوع الرسالة"
            value={type}
            onChange={(e) => {
              setType(e.target.value as MessageType);
              setSuccess(false);
            }}
            fullWidth
          >
            {Object.entries(typeLabels).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="رقم الهاتف (مع رمز الدولة)"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            fullWidth
          />

          {type === "text" && (
            <TextField
              label="نص الرسالة"
              value={text}
              onChange={(e) => setText(e.target.value)}
              multiline
              minRows={3}
              fullWidth
            />
          )}

          {(type === "document" || type === "image") && (
            <>
              <TextField
                label="رابط الملف"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                fullWidth
              />
              {type === "document" && (
                <TextField
                  label="اسم الملف"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  fullWidth
                />
              )}
              <TextField
                label="تعليق (اختياري)"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                fullWidth
              />
            </>
          )}

          {type === "template" && (
            <Stack direction="row" spacing={2}>
              <TextField
                label="اسم القالب"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                fullWidth
              />
              <TextField
                label="رمز اللغة"
                value={languageCode}
                onChange={(e) => setLanguageCode(e.target.value)}
                fullWidth
              />
            </Stack>
          )}

          {type === "location" && (
            <>
              <Stack direction="row" spacing={2}>
                <TextField
                  label="خط العرض (latitude)"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  fullWidth
                />
                <TextField
                  label="خط الطول (longitude)"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  fullWidth
                />
              </Stack>
              <TextField
                label="اسم الموقع (اختياري)"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                fullWidth
              />
              <TextField
                label="العنوان (اختياري)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                fullWidth
              />
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>إغلاق</Button>
        <Button
          variant="contained"
          onClick={handleSend}
          disabled={sending || !canSend}
        >
          {sending ? "جاري الإرسال..." : "إرسال"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
