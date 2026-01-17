import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  InputBase,
  Select,
  MenuItem,
  Paper,
  Avatar,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FullscreenExitIcon from "@mui/icons-material/FullscreenExit";
import LiveHelpRoundedIcon from "@mui/icons-material/LiveHelpRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import { styled } from "@mui/system";
import { useNavigate } from "react-router-dom";
import defaultIcon from ".././img/img1.jpg";
import profileImage from "../img/profile.svg";

const SearchContainer = styled(Paper)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  padding: "6px 16px",
  borderRadius: "30px",
  backgroundColor: "#f0f2f5", // Qidiruv maydoni foni
  boxShadow: "none",
  width: 400,
  border: "1px solid #e0e0e0",
}));

export default function Navbar() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setFullName(parsedUser.fullName || "Foydalanuvchi");
      } catch (e) {
        console.error("Foydalanuvchi ma'lumotlarini tahlil qilishda xato:", e);
        setFullName("Xato");
      }
    }

    const updateTime = () => {
      const now = new Date();
      const options = {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      };
      setCurrentTime(now.toLocaleTimeString("uz-UZ", options));
    };

    updateTime();
    const intervalId = setInterval(updateTime, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: "#1A2027",
        boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
        zIndex: 1100,
        px: { xs: 1, md: 3 },
        py: 1,
        borderBottom: "none",
      }}
    >
      <Toolbar
        disableGutters
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            component="img"
            src={defaultIcon}
            alt="Elixire Logo"
            onClick={() => navigate("/")}
            sx={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              transition: "transform 0.2s ease-in-out",
              "&:hover": {
                transform: "scale(1.05)",
              },
            }}
          />
          <Typography
            variant="h5"
            fontWeight={700}
            sx={{ color: "#ffffff", cursor: "pointer", letterSpacing: "0.5px" }} // "Shift Academy" matni oq rangda
            onClick={() => navigate("/")}
          >
            Shift Academy
          </Typography>
        </Box>

        <SearchContainer>
          <InputBase
            placeholder="Qidiruv..."
            sx={{
              flex: 1,
              fontSize: "0.95rem",
              color: "#333",
              bgcolor: "#f0f2f5", // Qidiruv maydoni matni rangi
            }}
          />
          <SearchIcon sx={{ color: "#888", ml: 1 }} />
        </SearchContainer>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2.5 }}>
          <Select
            defaultValue="uz"
            size="small"
            variant="outlined"
            sx={{
              height: 40,
              fontSize: 15,
              fontWeight: 500,
              bgcolor: "#2A3037", // Til tanlash foni to'qroq kulrang
              borderRadius: "25px",
              ".MuiOutlinedInput-notchedOutline": { border: "none" },
              ".MuiSelect-select": {
                pr: "28px !important",
                pl: "14px !important",
                color: "#E0E0E0", // Til tanlash matni oq rangda
              },
              ".MuiSvgIcon-root": {
                color: "#E0E0E0", // Til tanlash o'qi ikonasi oq rangda
              },
            }}
          >
            <MenuItem value="uz">UZ</MenuItem>
            <MenuItem value="en">EN</MenuItem>
            <MenuItem value="ru">RU</MenuItem>
          </Select>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              color: "#ffffff", // Vaqt matni oq rangda
              fontWeight: 500,
            }}
          >
            <Typography variant="body1" sx={{ mr: 0.5 }}>
              {currentTime}
            </Typography>
          </Box>

          <IconButton
            sx={{
              color: "#ffffff", // Ikonkalar oq rangda
              "&:hover": { color: "#e0e0e0", bgcolor: "rgba(255,255,255,0.1)" },
            }}
          >
            <FullscreenExitIcon />
          </IconButton>
          <IconButton
            sx={{
              color: "#ffffff", // Ikonkalar oq rangda
              "&:hover": { color: "#e0e0e0", bgcolor: "rgba(255,255,255,0.1)" },
            }}
          >
            <NotificationsNoneRoundedIcon />
          </IconButton>
          <IconButton
            sx={{
              color: "#ffffff", // Ikonkalar oq rangda
              "&:hover": { color: "#e0e0e0", bgcolor: "rgba(255,255,255,0.1)" },
            }}
          >
            <LiveHelpRoundedIcon />
          </IconButton>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              cursor: "pointer",
            }}
          >
            <Typography
              variant="body1"
              sx={{ fontWeight: 600, color: "#ffffff" }}
            >
              {fullName}
            </Typography>
            <Avatar
              alt="Profil rasmi"
              src={profileImage}
              sx={{
                width: 40,
                height: 40,
                border: "2px solid #ffffff", // Avatar chegarasi oq rangda
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              }}
            />
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
