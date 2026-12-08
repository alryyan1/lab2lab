import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  Divider,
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
  useMediaQuery,
  useTheme,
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
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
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
    <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
      <Stack
        direction="row"
        sx={{ alignItems: "center", mb: 2, flexWrap: "wrap", gap: 1 }}
      >
        <Typography
          variant="h5"
          sx={{ flexGrow: 1, fontWeight: 600, fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
        >
          المعامل
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreateDialog}
          sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}
        >
          إضافة معمل
        </Button>
      </Stack>

      <TextField
        placeholder="بحث بالاسم أو المالك أو الهاتف أو العنوان..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        size="small"
        fullWidth
        sx={{ mb: 2, maxWidth: { sm: 360 } }}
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

      {!isDesktop ? (
        <Stack spacing={1.5}>
          {filteredLabs.map((lab) => (
            <Card
              key={lab.id}
              variant="outlined"
              onClick={() => setActionsLab(lab)}
              sx={{ cursor: "pointer" }}
            >
              <CardContent sx={{ p: 2 }}>
                <Stack
                  direction="row"
                  sx={{ alignItems: "flex-start", justifyContent: "space-between" }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }} noWrap>
                      {lab.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(lab.createdAt)} · ترتيب {lab.order}
                    </Typography>
                  </Box>
                  <Switch
                    checked={lab.available}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleToggleAvailable(lab);
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </Stack>

                <Stack
                  direction="row"
                  sx={{ mt: 1, flexWrap: "wrap", gap: 1 }}
                >
                  <Chip
                    size="small"
                    label={lab.isApproved ? "معتمد" : "بانتظار الاعتماد"}
                    color={lab.isApproved ? "success" : "warning"}
                  />
                  {lab.isOnline && (
                    <Chip size="small" label="متصل الآن" color="info" />
                  )}
                </Stack>

                <Divider sx={{ my: 1.5 }} />

                <Stack spacing={0.5}>
                  {lab.ownerUserName && (
                    <Typography variant="body2" color="text.secondary">
                      المالك: {lab.ownerUserName}
                    </Typography>
                  )}
                  {lab.phone && (
                    <Typography variant="body2" color="text.secondary">
                      الهاتف: {lab.phone}
                    </Typography>
                  )}
                  {lab.address && (
                    <Typography variant="body2" color="text.secondary" noWrap>
                      العنوان: {lab.address}
                    </Typography>
                  )}
                </Stack>

                <Stack direction="row" sx={{ mt: 1.5, gap: 2 }}>
                  <Typography variant="body2">
                    التحاليل: {counts[lab.id]?.tests ?? "…"}
                  </Typography>
                  <Typography variant="body2">
                    المرضى: {counts[lab.id]?.patients ?? "…"}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          ))}
          {!loading && filteredLabs.length === 0 && (
            <Typography color="text.secondary" sx={{ textAlign: "center", p: 4 }}>
              لا توجد معامل مطابقة
            </Typography>
          )}
        </Stack>
      ) : (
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
      )}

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
