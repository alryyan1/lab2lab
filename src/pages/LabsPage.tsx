import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import PeopleIcon from "@mui/icons-material/People";
import PriceChangeIcon from "@mui/icons-material/PriceChange";
import SearchIcon from "@mui/icons-material/Search";
import LabFormDialog from "../components/LabFormDialog";
import { formatDate } from "../lib/format";
import {
  createLab,
  getLabPatientCount,
  getLabTestCount,
  setLabAvailability,
  subscribeToLabs,
  updateLab,
} from "../lib/labs";
import type { Lab, LabInput } from "../types";

interface LabCounts {
  tests: number | null;
  patients: number | null;
}

export default function LabsPage() {
  const navigate = useNavigate();
  const [labs, setLabs] = useState<Lab[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLab, setEditingLab] = useState<Lab | null>(null);
  const [actionsLab, setActionsLab] = useState<Lab | null>(null);
  const [counts, setCounts] = useState<Record<string, LabCounts>>({});
  const fetchedCountIds = useRef(new Set<string>());

  useEffect(() => {
    const unsubscribe = subscribeToLabs((data) => {
      setLabs(data);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    labs.forEach((lab) => {
      if (fetchedCountIds.current.has(lab.id)) return;
      fetchedCountIds.current.add(lab.id);
      Promise.all([getLabTestCount(lab.id), getLabPatientCount(lab.id)]).then(
        ([tests, patients]) => {
          setCounts((prev) => ({ ...prev, [lab.id]: { tests, patients } }));
        },
      );
    });
  }, [labs]);

  const filteredLabs = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return labs;
    return labs.filter(
      (lab) =>
        (lab.name ?? "").toLowerCase().includes(term) ||
        (lab.ownerUserName ?? "").toLowerCase().includes(term) ||
        (lab.phone ?? "").toLowerCase().includes(term) ||
        (lab.address ?? "").toLowerCase().includes(term),
    );
  }, [labs, search]);

  const openCreateDialog = () => {
    setEditingLab(null);
    setDialogOpen(true);
  };

  const openEditDialog = (lab: Lab) => {
    setEditingLab(lab);
    setDialogOpen(true);
  };

  const handleSubmit = async (input: LabInput) => {
    if (editingLab) {
      await updateLab(editingLab.id, input);
    } else {
      await createLab(input);
    }
  };

  const handleToggleAvailable = (lab: Lab) => {
    setLabAvailability(lab.id, !lab.available);
  };

  const handleEditFromActions = () => {
    if (actionsLab) openEditDialog(actionsLab);
    setActionsLab(null);
  };

  const handlePricesFromActions = () => {
    if (actionsLab) navigate(`/labs/${actionsLab.id}/prices`);
    setActionsLab(null);
  };

  const handlePatientsFromActions = () => {
    if (actionsLab) navigate(`/labs/${actionsLab.id}/patients`);
    setActionsLab(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: "center", mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
          المعامل
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreateDialog}
        >
          إضافة معمل
        </Button>
      </Stack>

      <TextField
        placeholder="بحث بالاسم أو المالك أو الهاتف أو العنوان..."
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
              <TableCell>الترتيب</TableCell>
              <TableCell>اسم المعمل</TableCell>
              <TableCell>المالك</TableCell>
              <TableCell>الهاتف</TableCell>
              <TableCell>العنوان</TableCell>
              <TableCell align="center">عدد التحاليل</TableCell>
              <TableCell align="center">عدد المرضى</TableCell>
              <TableCell>الحالة</TableCell>
              <TableCell>مفعّل</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredLabs.map((lab) => (
              <TableRow
                key={lab.id}
                hover
                onClick={() => setActionsLab(lab)}
                sx={{ cursor: "pointer" }}
              >
                <TableCell>{lab.order}</TableCell>
                <TableCell>
                  <Typography variant="body2">{lab.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(lab.createdAt)}
                  </Typography>
                </TableCell>
                <TableCell>{lab.ownerUserName}</TableCell>
                <TableCell>{lab.phone}</TableCell>
                <TableCell>{lab.address}</TableCell>
                <TableCell align="center">
                  {counts[lab.id]?.tests ?? "…"}
                </TableCell>
                <TableCell align="center">
                  {counts[lab.id]?.patients ?? "…"}
                </TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={lab.isApproved ? "معتمد" : "بانتظار الاعتماد"}
                    color={lab.isApproved ? "success" : "warning"}
                  />
                  {lab.isOnline && (
                    <Chip
                      size="small"
                      label="متصل الآن"
                      color="info"
                      sx={{ ml: 1 }}
                    />
                  )}
                </TableCell>
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Switch
                    checked={lab.available}
                    onChange={() => handleToggleAvailable(lab)}
                  />
                </TableCell>
              </TableRow>
            ))}
            {!loading && filteredLabs.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} align="center">
                  لا توجد معامل مطابقة
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <LabFormDialog
        open={dialogOpen}
        lab={editingLab}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />

      <Dialog open={!!actionsLab} onClose={() => setActionsLab(null)} fullWidth maxWidth="xs">
        <DialogTitle>{actionsLab?.name}</DialogTitle>
        <List>
          <ListItemButton onClick={handleEditFromActions}>
            <ListItemIcon>
              <EditIcon />
            </ListItemIcon>
            <ListItemText primary="تعديل بيانات المعمل" />
          </ListItemButton>
          <ListItemButton onClick={handlePricesFromActions}>
            <ListItemIcon>
              <PriceChangeIcon color="primary" />
            </ListItemIcon>
            <ListItemText primary="إدارة أسعار التحاليل" />
          </ListItemButton>
          <ListItemButton onClick={handlePatientsFromActions}>
            <ListItemIcon>
              <PeopleIcon color="action" />
            </ListItemIcon>
            <ListItemText primary="عرض المرضى" />
          </ListItemButton>
        </List>
      </Dialog>
    </Box>
  );
}
