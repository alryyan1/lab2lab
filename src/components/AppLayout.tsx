import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import LogoutIcon from "@mui/icons-material/Logout";
import MarkunreadMailboxIcon from "@mui/icons-material/MarkunreadMailbox";
import PriceCheckIcon from "@mui/icons-material/PriceCheck";
import ScienceIcon from "@mui/icons-material/Science";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

const drawerWidth = 240;

const navItems = [
  { label: "لوحة التحكم", to: "/", icon: <DashboardIcon /> },
  { label: "المعامل", to: "/labs", icon: <ScienceIcon /> },
  { label: "الأسعار الأساسية", to: "/cash-prices", icon: <PriceCheckIcon /> },
  { label: "قوالب الرسائل", to: "/templates", icon: <MarkunreadMailboxIcon /> },
];

export default function AppLayout() {
  const location = useLocation();

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar
        position="fixed"
        color="primary"
        enableColorOnDark
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            إدارة عقود المعامل
          </Typography>
          <Tooltip title="تسجيل الخروج">
            <IconButton color="inherit" onClick={() => signOut(auth)}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        anchor="left"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: "border-box",
          },
        }}
      >
        <Toolbar />
        <List>
          {navItems.map((item) => {
            const selected =
              item.to === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.to);
            return (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                selected={selected}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            );
          })}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
