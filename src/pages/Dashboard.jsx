import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import ListItemIcon from "@mui/material/ListItemIcon";
import Box from "@mui/material/Box";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

import MenuOpenRoundedIcon from "@mui/icons-material/MenuOpenRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";
import PeopleOutlineRoundedIcon from "@mui/icons-material/PeopleOutlineRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import SettingsApplicationsRoundedIcon from "@mui/icons-material/SettingsApplicationsRounded";
import DashboardCustomizeRoundedIcon from "@mui/icons-material/DashboardCustomizeRounded";
import api from "../services/api";

export default function Dashboard() {
  // Nomini DashboardLayout ga o'zgartirdim
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        navigate("/api/auth/login", { replace: true });
        return;
      }

      try {
        await api.get("/auth/verify-token", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setLoading(false);
      } catch (error) {
        localStorage.clear();
        navigate("/api/auth/login", { replace: true });
      }
    };

    checkToken();
  }, [navigate]);
  

  const menuItems = [
    {
      label: "Boshqaruv paneli",
      path: "/",
      icon: <DashboardCustomizeRoundedIcon />,
    },
    { label: "O'qituvchilar", path: "/teacher", icon: <SchoolRoundedIcon /> },
    { label: "Guruhlar", path: "/groups", icon: <GroupRoundedIcon /> },
    {
      label: "O'quvchilar",
      path: "/students",
      icon: <PeopleOutlineRoundedIcon />,
    },
    {
      label: "Moliya",
      path: "/finance",
      icon: <AccountBalanceWalletRoundedIcon />,
    },
    { label: "Hisobotlar", path: "/reports", icon: <InsightsRoundedIcon /> },
    {
      label: "Sozlamalar",
      path: "/settings",
      icon: <SettingsApplicationsRoundedIcon />,
    },
  ];

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#f0f2f5",
      }}
    >
      <Navbar />
      <Box
        sx={{
          display: "flex",
          flexGrow: 1,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            width: sidebarOpen ? 260 : 80,
            bgcolor: "#2c3e50",
            boxShadow: "6px 0 18px rgba(0,0,0,0.2)",
            transition: "width 0.3s ease-in-out",
            overflowX: "hidden",
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            py: 3,
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: sidebarOpen ? "space-between" : "center",
              alignItems: "center",
              px: 2.5,
              mb: 3,
              pb: 1.5,
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            {sidebarOpen && (
              <Typography
                variant="h6"
                sx={{
                  m: 0,
                  fontWeight: "bold",
                  color: "#64b5f6",
                  letterSpacing: "0.5px",
                }}
              >
                Admin Panel
              </Typography>
            )}
            <IconButton
              onClick={toggleSidebar}
              size="medium"
              sx={{
                color: "#ffffff",
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
              }}
              aria-label="toggle sidebar"
            >
              <MenuOpenRoundedIcon
                sx={{
                  transform: sidebarOpen ? "rotate(0deg)" : "rotate(180deg)",
                  transition: "transform 0.3s ease-in-out",
                }}
              />
            </IconButton>
          </Box>

          <List component="nav" sx={{ flexGrow: 1, px: 1.5 }}>
            {menuItems.map(({ label, path, icon }) => {
              const selected = location.pathname === path;
              return (
                <Tooltip
                  key={label}
                  title={!sidebarOpen ? label : ""}
                  placement="right"
                  arrow
                  disableFocusListener={sidebarOpen}
                  disableHoverListener={sidebarOpen}
                  disableTouchListener={sidebarOpen}
                >
                  <ListItemButton
                    selected={selected}
                    onClick={() => navigate(path)}
                    sx={{
                      mb: 1.2,
                      borderRadius: "8px",
                      py: 1.5,
                      px: 2,
                      transition: "all 0.3s ease-in-out",
                      justifyContent: sidebarOpen ? "flex-start" : "center",
                      color: selected ? "#ffffff" : "#b0bec5",
                      bgcolor: selected
                        ? "rgba(100, 181, 246, 0.2)"
                        : "transparent",
                      "&:hover": {
                        bgcolor: "rgba(100, 181, 246, 0.1)",
                        color: "#ffffff",
                        transform: "translateX(3px)",
                      },
                      "&.Mui-selected": {
                        "& .MuiListItemIcon-root": {
                          color: "#64b5f6",
                        },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        color: selected ? "#64b5f6" : "#b0bec5",
                        minWidth: 0,
                        mr: sidebarOpen ? 2 : "auto",
                        justifyContent: "center",
                        transition: "color 0.3s ease-in-out",
                      }}
                    >
                      {icon}
                    </ListItemIcon>
                    <Collapse
                      in={sidebarOpen}
                      orientation="horizontal"
                      timeout="auto"
                    >
                      <ListItemText
                        primary={label}
                        primaryTypographyProps={{ fontWeight: 500 }}
                      />
                    </Collapse>
                  </ListItemButton>
                </Tooltip>
              );
            })}
          </List>
        </Box>

        {/* Outlet komponenti ichiga boshqa sahifalar render qilinadi */}
        <Box
          sx={{
            flexGrow: 1,
            p: 3,
            overflowY: "auto",
            bgcolor: "#f0f2f5",
            borderRadius: "12px",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
