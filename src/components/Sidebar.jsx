import React from "react";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  useTheme,
} from "@mui/material";
import SpaceDashboardRoundedIcon from "@mui/icons-material/SpaceDashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import SupervisorAccountRoundedIcon from "@mui/icons-material/SupervisorAccountRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import ExitToAppRoundedIcon from "@mui/icons-material/ExitToAppRounded"; // Log out icon
import { Link, useLocation } from "react-router-dom";

const drawerWidth = 240;

const menuItems = [
  { label: "Asosiy", path: "/", icon: <SpaceDashboardRoundedIcon /> },
  { label: "Talabalar", path: "/students", icon: <PeopleAltRoundedIcon /> },
  {
    label: "Murabbiylar",
    path: "/teachers",
    icon: <SupervisorAccountRoundedIcon />,
  },
  { label: "Sozlamalar", path: "/settings", icon: <SettingsRoundedIcon /> },
];

export default function Sidebar() {
  const location = useLocation();
  const theme = useTheme(); 

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: drawerWidth,
          boxSizing: "border-box",
          backgroundColor: "#1A2027",
          color: "#E0E0E0",
          borderRight: "none",
          boxShadow: "5px 0 15px rgba(0, 0, 0, 0.3)",
          pt: 4,
        },
      }}
    >
      <Box sx={{ px: 3, mb: 5 }}>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            color: "#61DAFB",
            textAlign: "center",
            textTransform: "uppercase",
            letterSpacing: "1px",
          }}
        >
          Panelim
        </Typography>
      </Box>
      <List sx={{ px: 2 }}>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
            component={Link}
            to={item.path}
            sx={{
              mb: 1.5,
              borderRadius: "10px",
              py: 1.2,
              px: 2,
              backgroundColor:
                location.pathname === item.path
                  ? "rgba(97, 218, 251, 0.15)"
                  : "transparent",
              "&:hover": {
                backgroundColor: "rgba(97, 218, 251, 0.08)",
                transform: "translateX(3px)",
                transition: "transform 0.2s ease-out",
              },
              "&.Mui-selected": {
                backgroundColor: "rgba(97, 218, 251, 0.2)",
              },
            }}
          >
            <ListItemIcon
              sx={{
                color: location.pathname === item.path ? "#61DAFB" : "#B0B0B0", // Aktiv ikonka rangi
                minWidth: 40,
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{
                fontWeight: 600,
                color: location.pathname === item.path ? "#FFFFFF" : "#E0E0E0", // Aktiv matn rangi
              }}
            />
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ flexGrow: 1 }} />{" "}
      {/* Menyu va pastki qism orasidagi bo'sh joy */}
      <List sx={{ px: 2, mb: 2 }}>
        <ListItemButton
          sx={{
            mb: 1.5,
            borderRadius: "10px",
            py: 1.2,
            px: 2,
            color: "#E0E0E0",
            "&:hover": {
              backgroundColor: "rgba(255, 0, 0, 0.1)", // Qizil rangda hover
              transform: "translateX(3px)",
              transition: "transform 0.2s ease-out",
            },
          }}
        >
          <ListItemIcon sx={{ color: "#FF6B6B", minWidth: 40 }}>
            <ExitToAppRoundedIcon />
          </ListItemIcon>
          <ListItemText
            primary="Chiqish"
            primaryTypographyProps={{
              fontWeight: 600,
              color: "#E0E0E0",
            }}
          />
        </ListItemButton>
      </List>
    </Drawer>
  );
}

