import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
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
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import SendIcon from "@mui/icons-material/Send";
import SmsIcon from "@mui/icons-material/Sms";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TemplateFormDialog from "../components/TemplateFormDialog";
import TemplateSendDialog from "../components/TemplateSendDialog";
import { subscribeToLabs } from "../lib/labs";
import {
  createTemplate,
  deleteTemplate,
  subscribeToTemplates,
  updateTemplate,
} from "../lib/templates";
import type { Lab, MessageTemplate, MessageTemplateInput } from "../types";

export default function TemplatesPage() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const [labs, setLabs] = useState<Lab[]>([]);
  const [labSearch, setLabSearch] = useState("");
  const [selectedLab, setSelectedLab] = useState<Lab | null>(null);

  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(
    null,
  );
  const [sendingTemplate, setSendingTemplate] = useState<MessageTemplate | null>(
    null,
  );

  useEffect(() => {
    const unsubscribe = subscribeToLabs((data) => {
      setLabs(data);
      setSelectedLab((prev) => prev ?? data[0] ?? null);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!selectedLab) {
      setTemplates([]);
      return;
    }
    setLoadingTemplates(true);
    const unsubscribe = subscribeToTemplates(selectedLab.id, (data) => {
      setTemplates(data);
      setLoadingTemplates(false);
    });
    return unsubscribe;
  }, [selectedLab]);

  const filteredLabs = useMemo(() => {
    const term = labSearch.trim().toLowerCase();
    if (!term) return labs;
    return labs.filter((lab) => (lab.name ?? "").toLowerCase().includes(term));
  }, [labs, labSearch]);

  const openCreateDialog = () => {
    setEditingTemplate(null);
    setDialogOpen(true);
  };

  const openEditDialog = (template: MessageTemplate) => {
    setEditingTemplate(template);
    setDialogOpen(true);
  };

  const handleSubmit = async (input: MessageTemplateInput) => {
    if (!selectedLab) return;
    if (editingTemplate) {
      await updateTemplate(selectedLab.id, editingTemplate.id, input);
    } else {
      await createTemplate(selectedLab.id, input);
    }
  };

  const handleToggleActive = (template: MessageTemplate) => {
    if (!selectedLab) return;
    updateTemplate(selectedLab.id, template.id, { active: !template.active });
  };

  const handleDelete = (template: MessageTemplate) => {
    if (!selectedLab) return;
    if (confirm(`حذف قالب "${template.name}"؟`)) {
      deleteTemplate(selectedLab.id, template.id);
    }
  };

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
      <Typography
        variant="h5"
        sx={{ fontWeight: 600, mb: 2, fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
      >
        قوالب رسائل SMS / واتساب
      </Typography>

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{ alignItems: "flex-start" }}
      >
        <Paper sx={{ width: { xs: "100%", md: 300 }, flexShrink: 0 }}>
          <Box sx={{ p: 1.5 }}>
            <TextField
              placeholder="بحث عن معمل..."
              value={labSearch}
              onChange={(e) => setLabSearch(e.target.value)}
              size="small"
              fullWidth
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
          </Box>
          <List
            sx={{ maxHeight: { xs: 280, md: 560 }, overflowY: "auto" }}
            dense
            {filteredLabs.map((lab) => (
              <ListItemButton
                key={lab.id}
                selected={selectedLab?.id === lab.id}
                onClick={() => setSelectedLab(lab)}
              >
                <ListItemText
                  primary={lab.name}
                  secondary={lab.phone}
                />
              </ListItemButton>
            ))}
            {filteredLabs.length === 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ p: 2, textAlign: "center" }}
              >
                لا توجد معامل مطابقة
              </Typography>
            )}
          </List>
        </Paper>

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          {!selectedLab ? (
            <Paper sx={{ p: 4, textAlign: "center" }}>
              <Typography color="text.secondary">
                اختر معملاً من القائمة لعرض قوالبه
              </Typography>
            </Paper>
          ) : (
            <>
              <Stack
                direction="row"
                sx={{ alignItems: "center", mb: 2, flexWrap: "wrap", gap: 1 }}
                spacing={2}
              >
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                  قوالب {selectedLab.name}
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={openCreateDialog}
                  sx={{ flex: { xs: "1 1 100%", sm: "0 0 auto" } }}
                >
                  إضافة قالب
                </Button>
              </Stack>

              {!isDesktop ? (
                <Stack spacing={1.5}>
                  {templates.map((template) => (
                    <Card key={template.id} variant="outlined">
                      <CardContent sx={{ p: 2 }}>
                        <Stack
                          direction="row"
                          sx={{ alignItems: "flex-start", justifyContent: "space-between" }}
                        >
                          <Stack direction="row" sx={{ alignItems: "center", gap: 1, minWidth: 0 }}>
                            <Chip
                              size="small"
                              icon={
                                template.channel === "sms" ? <SmsIcon /> : <WhatsAppIcon />
                              }
                              label={template.channel === "sms" ? "SMS" : "واتساب"}
                              color={template.channel === "sms" ? "default" : "success"}
                              variant="outlined"
                            />
                            <Typography variant="subtitle1" sx={{ fontWeight: 600 }} noWrap>
                              {template.name}
                            </Typography>
                          </Stack>
                          <Switch
                            checked={template.active}
                            onChange={() => handleToggleActive(template)}
                          />
                        </Stack>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 1 }}
                          noWrap
                        >
                          {template.body}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          المتغيرات: {template.variables?.length ?? 0}
                        </Typography>

                        <Divider sx={{ my: 1.5 }} />

                        <Stack direction="row" sx={{ justifyContent: "flex-end", gap: 0.5 }}>
                          <Tooltip title="إرسال">
                            <IconButton
                              color="primary"
                              onClick={() => setSendingTemplate(template)}
                            >
                              <SendIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل">
                            <IconButton onClick={() => openEditDialog(template)}>
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف">
                            <IconButton
                              color="error"
                              onClick={() => handleDelete(template)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                  {!loadingTemplates && templates.length === 0 && (
                    <Typography color="text.secondary" sx={{ textAlign: "center", p: 4 }}>
                      لا توجد قوالب لهذا المعمل بعد
                    </Typography>
                  )}
                </Stack>
              ) : (
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>القناة</TableCell>
                      <TableCell>اسم القالب</TableCell>
                      <TableCell>معاينة النص</TableCell>
                      <TableCell align="center">المتغيرات</TableCell>
                      <TableCell>مفعّل</TableCell>
                      <TableCell align="right">إجراءات</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {templates.map((template) => (
                      <TableRow key={template.id} hover>
                        <TableCell>
                          <Chip
                            size="small"
                            icon={
                              template.channel === "sms" ? (
                                <SmsIcon />
                              ) : (
                                <WhatsAppIcon />
                              )
                            }
                            label={template.channel === "sms" ? "SMS" : "واتساب"}
                            color={template.channel === "sms" ? "default" : "success"}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>{template.name}</TableCell>
                        <TableCell sx={{ maxWidth: 320 }}>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            noWrap
                          >
                            {template.body}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          {template.variables?.length ?? 0}
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={template.active}
                            onChange={() => handleToggleActive(template)}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="إرسال">
                            <IconButton
                              color="primary"
                              onClick={() => setSendingTemplate(template)}
                            >
                              <SendIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل">
                            <IconButton onClick={() => openEditDialog(template)}>
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف">
                            <IconButton
                              color="error"
                              onClick={() => handleDelete(template)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                    {!loadingTemplates && templates.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          لا توجد قوالب لهذا المعمل بعد
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              )}
            </>
          )}
        </Box>
      </Stack>

      <TemplateFormDialog
        open={dialogOpen}
        template={editingTemplate}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />

      <TemplateSendDialog
        template={sendingTemplate}
        lab={selectedLab}
        onClose={() => setSendingTemplate(null)}
      />
    </Box>
  );
}
