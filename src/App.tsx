import { Route, Routes } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import AppLayout from "./components/AppLayout";
import CashPricesPage from "./pages/CashPricesPage";
import DashboardPage from "./pages/DashboardPage";
import LabsPage from "./pages/LabsPage";
import LabPatientsPage from "./pages/LabPatientsPage";
import LabPricesPage from "./pages/LabPricesPage";
import LoginPage from "./pages/LoginPage";
import TemplatesPage from "./pages/TemplatesPage";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100svh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/labs" element={<LabsPage />} />
        <Route path="/labs/:labId/prices" element={<LabPricesPage />} />
        <Route path="/labs/:labId/patients" element={<LabPatientsPage />} />
        <Route path="/cash-prices" element={<CashPricesPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
      </Route>
    </Routes>
  );
}
