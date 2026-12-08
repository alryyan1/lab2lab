import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Stack,
  TextField,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { sendSms } from "../lib/sms";
import type { Patient } from "../types";

interface SmsSendDialogProps {
  patient: Patient | null;
  onClose: () => void;
}

export default function SmsSendDialog({ patient, onClose }: SmsSendDialogProps) {
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [isOtp, setIsOtp] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (!patient) return;
    setTo(patient.phone ?? "");
    setMessage("");
    setIsOtp(false);
    setError(null);
    setSuccess(false);
  }, [patient]);

  const handleSend = async () => {
    if (!to || !message.trim()) return;
    setSending(true);
    setError(null);
    try {
      await sendSms({ to, message, isOtp });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل إرسال الرسالة");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={!!patient} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        إرسال SMS - {patient?.name}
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

          <TextField
            label="نص الرسالة"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            multiline
            minRows={3}
            fullWidth
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={isOtp}
                onChange={(e) => setIsOtp(e.target.checked)}
              />
            }
            label="رسالة OTP"
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>إغلاق</Button>
        <Button
          variant="contained"
          onClick={handleSend}
          disabled={sending || !to || !message.trim()}
        >
          {sending ? "جاري الإرسال..." : "إرسال"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
