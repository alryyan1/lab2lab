import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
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

  useEffect(() => {
    if (!patient) {
      setItems([]);
      return;
    }
    return subscribeToLabRequest(patient.id, setItems);
  }, [patient]);

  const total = items.reduce((sum, item) => sum + (item.price ?? 0), 0);

  return (
    <Dialog open={!!patient} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>التحاليل المطلوبة - {patient?.name}</DialogTitle>
      <DialogContent>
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
        {items.length > 0 && (
          <Typography variant="subtitle2" sx={{ mt: 2, textAlign: "left" }}>
            الإجمالي: {total}
          </Typography>
        )}
      </DialogContent>
    </Dialog>
  );
}
