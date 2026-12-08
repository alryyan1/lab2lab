import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { formatPrice } from "../lib/format";
import { subscribeToLabRequest } from "../lib/patients";
import type { LabRequestItem, Patient } from "../types";

interface PatientTestsDialogProps {
  patient: Patient | null;
  onClose: () => void;
}

export default function PatientTestsDialog({
  patient,
  onClose,
}: PatientTestsDialogProps) {
  const [items, setItems] = useState<LabRequestItem[]>([]);
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    if (!patient) {
      setItems([]);
      return;
    }
    return subscribeToLabRequest(patient.id, setItems);
  }, [patient]);

  const total = items.reduce((sum, item) => sum + (item.price ?? 0), 0);

  return (
    <Dialog open={!!patient} onClose={onClose} fullWidth maxWidth="sm" fullScreen={fullScreen}>
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        التحاليل المطلوبة - {patient?.name}
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>اسم التحليل</TableCell>
              <TableCell align="center">container_id</TableCell>
              <TableCell align="left">السعر</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{item.name}</TableCell>
                <TableCell align="center">{item.container_id}</TableCell>
                <TableCell align="left">{formatPrice(item.price)}</TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  لا توجد تحاليل مطلوبة
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </TableContainer>
        {items.length > 0 && (
          <Typography variant="subtitle2" sx={{ mt: 2, textAlign: "left" }}>
            الإجمالي: {total}
          </Typography>
        )}
      </DialogContent>
    </Dialog>
  );
}
