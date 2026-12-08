import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import {
  Alert,
  Box,
  Button,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
  ThemeProvider,
  createTheme,
  useTheme,
} from "@mui/material";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";

const ltrCache = createCache({ key: "muiltr" });

const errorMessages: Record<string, string> = {
  "auth/invalid-email": "البريد الإلكتروني غير صحيح",
  "auth/user-disabled": "تم تعطيل هذا الحساب",
  "auth/user-not-found": "بيانات الدخول غير صحيحة",
  "auth/wrong-password": "بيانات الدخول غير صحيحة",
  "auth/invalid-credential": "بيانات الدخول غير صحيحة",
  "auth/too-many-requests": "محاولات كثيرة، حاول لاحقاً",
};

export default function LoginPage() {
  const { authError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const outerTheme = useTheme();
  const ltrTheme = useMemo(
    () => createTheme(outerTheme, { direction: "ltr" }),
    [outerTheme],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(errorMessages[code] ?? "حدث خطأ أثناء تسجيل الدخول");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfo(null);
    if (!email) {
      setError("أدخل البريد الإلكتروني أولاً لإرسال رابط إعادة التعيين");
      return;
    }
    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setInfo("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني");
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(errorMessages[code] ?? "حدث خطأ أثناء إرسال رابط إعادة التعيين");
    } finally {
      setResetting(false);
    }
  };

  return (
    <CacheProvider value={ltrCache}>
      <ThemeProvider theme={ltrTheme}>
        <Box
          dir="ltr"
          sx={{
            minHeight: "100svh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "grey.100",
            p: 2,
          }}
        >
          <Paper
            component="form"
            onSubmit={handleSubmit}
            sx={{ p: { xs: 3, sm: 4 }, width: "100%", maxWidth: 360 }}
          >
            <Stack spacing={2}>
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <Box
                  component="img"
                  src="/logo.png"
                  alt="جودة"
                  sx={{ width: 96, height: 96 }}
                />
              </Box>
              <Typography variant="h6" sx={{ textAlign: "center" }}>
                تسجيل الدخول - إدارة عقود المعامل
              </Typography>
              {(error ?? authError) && (
                <Alert severity="error">{error ?? authError}</Alert>
              )}
              {info && <Alert severity="success">{info}</Alert>}
              <TextField
                label="البريد الإلكتروني"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
                required
                fullWidth
              />
              <TextField
                label="كلمة المرور"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
              />
              <Button type="submit" variant="contained" disabled={submitting} fullWidth>
                دخول
              </Button>
              <Link
                component="button"
                type="button"
                variant="body2"
                onClick={handleForgotPassword}
                disabled={resetting}
                sx={{ textAlign: "center" }}
              >
                نسيت كلمة المرور؟
              </Link>
            </Stack>
          </Paper>
        </Box>
      </ThemeProvider>
    </CacheProvider>
  );
}
