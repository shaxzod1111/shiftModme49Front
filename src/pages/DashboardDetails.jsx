// src/pages/DashboardHome.jsx
import React, { useState, useEffect } from "react";
import { Grid, Card, CardContent, Typography } from "@mui/material";
import api from ".././services/api"; // Sizning axios instansingiz

export default function DashboardDetails() {
  const [statistics, setStatistics] = useState({
    totalTeachers: 0,
    totalStudents: 0,
    totalGroups: 0,
    activeStudents: 0,
  });

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await api.get("/admin/dashboard/statistics");
        setStatistics(response.data);
      } catch (error) {
        console.error("Statistikalarni olishda xato:", error);
      }
    };
    fetchStatistics();
  }, []);

  return (
    <>
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          color: "#263238",
          mb: 4,
          fontSize: { xs: "1.8rem", md: "2.5rem" },
        }}
      >
        Boshqaruv Paneli
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3} sx={{ borderRadius: "12px", bgcolor: "#ffffff" }}>
            <CardContent>
              <Typography
                variant="h6"
                color="textSecondary"
                gutterBottom
                sx={{ fontWeight: 600 }}
              >
                Jami O'qituvchilar
              </Typography>
              <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                {statistics.totalTeachers}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3} sx={{ borderRadius: "12px", bgcolor: "#ffffff" }}>
            <CardContent>
              <Typography
                variant="h6"
                color="textSecondary"
                gutterBottom
                sx={{ fontWeight: 600 }}
              >
                Jami O'quvchilar
              </Typography>
              <Typography
                variant="h4"
                color="secondary"
                sx={{ fontWeight: 700 }}
              >
                {statistics.totalStudents}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3} sx={{ borderRadius: "12px", bgcolor: "#ffffff" }}>
            <CardContent>
              <Typography
                variant="h6"
                color="textSecondary"
                gutterBottom
                sx={{ fontWeight: 600 }}
              >
                Jami Guruhlar
              </Typography>
              <Typography
                variant="h4"
                color="success.main"
                sx={{ fontWeight: 700 }}
              >
                {statistics.totalGroups}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={3} sx={{ borderRadius: "12px", bgcolor: "#ffffff" }}>
            <CardContent>
              <Typography
                variant="h6"
                color="textSecondary"
                gutterBottom
                sx={{ fontWeight: 600 }}
              >
                Faol Userlar
              </Typography>
              <Typography
                variant="h4"
                color="info.main"
                sx={{ fontWeight: 700 }}
              >
                {statistics.activeStudents}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
