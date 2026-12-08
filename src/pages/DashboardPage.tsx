import { useEffect, useMemo, useState } from "react";
import { Box, Card, CardContent, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import PauseCircleIcon from "@mui/icons-material/PauseCircle";
import ScienceIcon from "@mui/icons-material/Science";
import WifiIcon from "@mui/icons-material/Wifi";
import { subscribeToLabs } from "../lib/labs";
import type { Lab } from "../types";

interface StatTileProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: "primary" | "success" | "warning" | "info" | "text.disabled";
}

function StatTile({ label, value, icon, color }: StatTileProps) {
  return (
    <Card variant="outlined">
      <CardContent
        sx={{ display: "flex", alignItems: "center", gap: 2 }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 48,
            borderRadius: "50%",
            bgcolor: (theme) =>
              color === "text.disabled"
                ? theme.palette.action.disabledBackground
                : `${theme.palette[color].main}1f`,
            color: (theme) =>
              color === "text.disabled"
                ? theme.palette.text.disabled
                : theme.palette[color].main,
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [labs, setLabs] = useState<Lab[]>([]);

  useEffect(() => {
    return subscribeToLabs(setLabs);
  }, []);

  const stats = useMemo(() => {
    const total = labs.length;
    const available = labs.filter((l) => l.available).length;
    const pendingApproval = labs.filter((l) => !l.isApproved).length;
    const online = labs.filter((l) => l.isOnline).length;
    const disabled = total - available;
    return { total, available, pendingApproval, online, disabled };
  }, [labs]);

  return (
    <Box sx={{ p: { xs: 1.5, sm: 3 } }}>
      <Typography
        variant="h5"
        sx={{ mb: { xs: 2, sm: 3 }, fontWeight: 600, fontSize: { xs: "1.1rem", sm: "1.5rem" } }}
      >
        لوحة التحكم
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(5, 1fr)",
          },
          gap: 2,
        }}
      >
        <StatTile
          label="إجمالي المعامل"
          value={stats.total}
          icon={<ScienceIcon />}
          color="primary"
        />
        <StatTile
          label="معامل مفعّلة"
          value={stats.available}
          icon={<CheckCircleIcon />}
          color="success"
        />
        <StatTile
          label="معامل معطّلة"
          value={stats.disabled}
          icon={<PauseCircleIcon />}
          color="text.disabled"
        />
        <StatTile
          label="بانتظار الاعتماد"
          value={stats.pendingApproval}
          icon={<HourglassEmptyIcon />}
          color="warning"
        />
        <StatTile
          label="متصل الآن"
          value={stats.online}
          icon={<WifiIcon />}
          color="info"
        />
      </Box>
    </Box>
  );
}
