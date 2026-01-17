import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Divider,
  Grid,
  CircularProgress,
  Alert,
  Snackbar,
} from "@mui/material";
import {
  AccountCircleRounded,
  AssessmentRounded,
  EditRounded,
  SaveRounded,
} from "@mui/icons-material";
import api from "../../services/api";

const defaultUserStructure = {
  id: "", // ID endi bo'sh string, chunki u backenddan keladi
  fullName: "",
  email: "",
  phone: "",
};

export default function Settings() {
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");
  const [totalBalance, setTotalBalance] = useState(0);
  const [studentCount, setStudentCount] = useState(0);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const savedUser = localStorage.getItem("user");
        let currentUserData = null;

        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          currentUserData = { ...defaultUserStructure, ...parsedUser };
          setUser(currentUserData);
          setFormData(currentUserData);
        } else {
          setUser(defaultUserStructure);
          setFormData(defaultUserStructure);
        }

        // Backenddan joriy foydalanuvchi ma'lumotlarini olish
        if (currentUserData && currentUserData.id) {
          const userResponse = await api.get(`/users/${currentUserData.id}`);
          const fetchedUser = userResponse.data;
          setUser(fetchedUser);
          setFormData(fetchedUser);
          localStorage.setItem("user", JSON.stringify(fetchedUser)); // localStorage'ni yangilash
        }

        // Barcha talabalar soni va umumiy balansni olish
        const studentsResponse = await api.get("/users", {
          params: { role: "ROLE_STUDENT" },
        });
        const students = studentsResponse.data;
        setStudentCount(students.length);

        const calculatedBalance = students.reduce(
          (sum, student) => sum + (student.balance || 0),
          0
        );
        setTotalBalance(calculatedBalance);
      } catch (error) {
        console.error("Ma'lumotlarni yuklashda xato:", error);
        showSnackbar(
          "Ma'lumotlarni yuklashda xatolik yuz berdi. Iltimos, keyinroq urinib ko'ring.",
          "error"
        );
        setUser(defaultUserStructure); // Xato bo'lsa ham default holatni o'rnatish
        setFormData(defaultUserStructure);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      if (!user || !user.id) {
        showSnackbar(
          "Foydalanuvchi ID topilmadi. Ma'lumotlarni saqlab bo'lmadi.",
          "error"
        );
        return;
      }
      const response = await api.put(`/users/${user.id}`, formData);
      const updatedUser = response.data;
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setEditMode(false);
      showSnackbar("Ma'lumotlar muvaffaqiyatli saqlandi!", "success");
    } catch (error) {
      console.error(
        "Ma'lumotlarni saqlashda xato:",
        error.response?.data || error.message || error
      );
      showSnackbar("Ma'lumotlarni saqlashda xatolik yuz berdi.", "error");
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbarOpen(false);
  };

  if (loading) {
    return (
      <Box
        sx={{
          p: 3,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "80vh",
        }}
      >
        <CircularProgress />
        <Typography variant="h6" sx={{ ml: 2, color: "#555" }}>
          Ma'lumotlar yuklanmoqda...
        </Typography>
      </Box>
    );
  }

  if (!user) {
    return (
      <Box sx={{ p: 3, textAlign: "center", color: "error.main" }}>
        <Typography variant="h6">
          Foydalanuvchi ma'lumotlari topilmadi. Iltimos, sahifani yangilang.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: "#f0f2f5", minHeight: "100vh" }}>
      <Typography
        variant="h4"
        component="h1"
        sx={{
          fontWeight: "bold",
          mb: 4,
          color: "#2c3e50",
          fontSize: { xs: "2rem", md: "2.5rem" },
        }}
      >
        Sozlamalar
      </Typography>

      <Grid container spacing={{ xs: 2, md: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper
            elevation={4}
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: "15px",
              bgcolor: "white",
              boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 2,
                color: "#424242",
              }}
            >
              <AccountCircleRounded sx={{ mr: 1, color: "#1976d2" }} />
              <Typography
                variant="h6"
                gutterBottom
                sx={{ fontWeight: 600, mb: 0 }}
              >
                Shaxsiy ma'lumotlar
              </Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />

            <TextField
              label="To‘liq ismi"
              name="fullName"
              fullWidth
              margin="normal"
              value={formData.fullName || ""}
              onChange={handleChange}
              disabled={!editMode}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
            />
            <TextField
              label="Email"
              name="email"
              fullWidth
              margin="normal"
              type="email"
              value={formData.email || ""}
              onChange={handleChange}
              disabled={!editMode}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
            />
            <TextField
              label="Telefon"
              name="phone"
              fullWidth
              margin="normal"
              value={formData.phone || ""}
              onChange={handleChange}
              disabled={!editMode}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
            />

            <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end" }}>
              {editMode ? (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSave}
                  startIcon={<SaveRounded />}
                  sx={{
                    borderRadius: "10px",
                    px: 3,
                    py: 1.2,
                    textTransform: "none",
                    fontSize: "1rem",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    "&:hover": { boxShadow: "0 6px 16px rgba(0,0,0,0.15)" },
                  }}
                >
                  Saqlash
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  onClick={() => setEditMode(true)}
                  startIcon={<EditRounded />}
                  sx={{
                    borderRadius: "10px",
                    px: 3,
                    py: 1.2,
                    textTransform: "none",
                    fontSize: "1rem",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                    "&:hover": { boxShadow: "0 6px 16px rgba(0,0,0,0.08)" },
                    borderColor: "primary.main",
                    color: "primary.main",
                  }}
                >
                  Tahrirlash
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper
            elevation={4}
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: "15px",
              bgcolor: "white",
              boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 2,
                color: "#424242",
              }}
            >
              <AssessmentRounded sx={{ mr: 1, color: "#ff9800" }} />
              <Typography
                variant="h6"
                gutterBottom
                sx={{ fontWeight: 600, mb: 0 }}
              >
                Statistika
              </Typography>
            </Box>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ color: "#555", mb: 0.5 }}>
                Umumiy balans:
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, color: "success.main" }}
              >
                {totalBalance.toLocaleString()} UZS
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle1" sx={{ color: "#555", mb: 0.5 }}>
                Barcha o‘quvchilar soni:
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, color: "info.main" }}
              >
                {studentCount} ta
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          sx={{ width: "100%", borderRadius: "10px" }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}
