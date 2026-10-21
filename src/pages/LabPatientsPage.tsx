import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Chip,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import SearchIcon from "@mui/icons-material/Search";
import SmsIcon from "@mui/icons-material/Sms";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import PatientTestsDialog from "../components/PatientTestsDialog";
import SmsSendDialog from "../components/SmsSendDialog";
import WhatsAppSendDialog from "../components/WhatsAppSendDialog";
import { formatDate } from "../lib/format";
import { subscribeToLabPatients } from "../lib/patients";
import type { Lab, Patient } from "../types";

const statusLabels: Record<string, { label: string; color: "default" | "success" | "warning" | "info" }> = {
  pending: { label: "قيد الانتظار", color: "warning" },
  completed: { label: "مكتمل", color: "success" },
  delivered: { label: "تم التسليم", color: "info" },
};

export default function LabPatientsPage() {
  const { labId } = useParams<{ labId: string }>();
  const navigate = useNavigate();
  const [lab, setLab] = useState<Lab | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [whatsAppPatient, setWhatsAppPatient] = useState<Patient | null>(null);
  const [smsPatient, setSmsPatient] = useState<Patient | null>(null);

  useEffect(() => {
    if (!labId) return;
    getDoc(doc(db, "labToLap", labId)).then((snap) => {
      if (snap.exists()) setLab({ id: snap.id, ...snap.data() } as Lab);
    });
  }, [labId]);

  useEffect(() => {
    if (!labId) return;
    const unsubscribe = subscribeToLabPatients(labId, (data) => {
      setPatients(data);
      setLoading(false);
    });
    return unsubscribe;
  }, [labId]);

  const filteredPatients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter(
      (p) =>
        (p.name ?? "").toLowerCase().includes(term) ||
        (p.phone ?? "").toLowerCase().includes(term) ||
        (p.barcode ?? "").toLowerCase().includes(term),
    );
  }, [patients, search]);

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
        <IconButton onClick={() => navigate("/labs")} sx={{ mr: 1 }}>
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
          مرضى {lab ? `- ${lab.name}` : ""}
        </Typography>
      </Stack>

      <TextField
        placeholder="بحث بالاسم أو الهاتف أو الباركود..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        size="small"
        sx={{ mb: 2, width: 360 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>الاسم</TableCell>
              <TableCell>الهاتف</TableCell>
              <TableCell>الباركود</TableCell>
              <TableCell>طلب بواسطة</TableCell>
              <TableCell>تاريخ الطلب</TableCell>
              <TableCell align="center">عينة مستلمة</TableCell>
              <TableCell>الحالة</TableCell>
              <TableCell align="center">النتيجة</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredPatients.map((patient) => {
              const status = statusLabels[patient.status] ?? {
                label: patient.status || "-",
                color: "default" as const,
              };
              return (
                <TableRow
                  key={patient.id}
                  hover
                  onClick={() => setSelectedPatient(patient)}
                  sx={{ cursor: "pointer" }}
                >
                  <TableCell>{patient.name}</TableCell>
                  <TableCell>{patient.phone}</TableCell>
                  <TableCell>{patient.barcode}</TableCell>
                  <TableCell>{patient.ordered_by_name}</TableCell>
                  <TableCell>{formatDate(patient.createdAt)}</TableCell>
                  <TableCell align="center">
                    <Chip
                      size="small"
                      label={patient.sample_delivered ? "نعم" : "لا"}
                      color={patient.sample_delivered ? "success" : "default"}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" label={status.label} color={status.color} />
                  </TableCell>
                  <TableCell
                    align="center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {patient.pdf_url && (
                      <Tooltip title="عرض النتيجة">
                        <IconButton
                          size="small"
                          component="a"
                          href={patient.pdf_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <PictureAsPdfIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    {patient.phone && (
                      <Tooltip title="إرسال واتساب">
                        <IconButton
                          size="small"
                          onClick={() => setWhatsAppPatient(patient)}
                        >
                          <WhatsAppIcon fontSize="small" sx={{ color: "#25D366" }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    {patient.phone && (
                      <Tooltip title="إرسال SMS">
                        <IconButton
                          size="small"
                          onClick={() => setSmsPatient(patient)}
                        >
                          <SmsIcon fontSize="small" color="primary" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {!loading && filteredPatients.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  لا يوجد مرضى مطابقون
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <PatientTestsDialog
        patient={selectedPatient}
        onClose={() => setSelectedPatient(null)}
      />
      <WhatsAppSendDialog
        patient={whatsAppPatient}
        onClose={() => setWhatsAppPatient(null)}
      />
      <SmsSendDialog patient={smsPatient} onClose={() => setSmsPatient(null)} />
    </Box>
  );
}
