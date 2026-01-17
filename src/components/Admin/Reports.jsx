import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
  Snackbar,
} from "@mui/material";
import {
  CalendarTodayRounded,
  BarChartRounded,
  PieChartRounded,
  MonetizationOnRounded,
  PaidRounded,
  CreditScoreRounded,
} from "@mui/icons-material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import api from "../../services/api";

const Reports = () => {
  const [dateRange, setDateRange] = useState("all-time");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payments, setPayments] = useState([]);
  const [totalPaymentsAmount, setTotalPaymentsAmount] = useState(0);
  const [amountPaid, setAmountPaid] = useState(0);
  const [outstandingBalance, setOutstandingBalance] = useState(0);
  const [paymentsCount, setPaymentsCount] = useState(0);
  const [outstandingStudentsCount, setOutstandingStudentsCount] = useState(0);

  const PIE_COLORS = ["#26A69A", "#FF7043", "#66BB6A"]; // Teal, Orange, Green

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = {};
        if (dateRange === "custom" && startDate && endDate) {
          params.startDate = startDate;
          params.endDate = endDate;
        } else if (dateRange !== "all-time") {
          const today = new Date();
          let calculatedStartDate = new Date();
          switch (dateRange) {
            case "last-week":
              calculatedStartDate.setDate(today.getDate() - 7);
              break;
            case "last-month":
              calculatedStartDate.setMonth(today.getMonth() - 1);
              break;
            case "last-quarter":
              calculatedStartDate.setMonth(today.getMonth() - 3);
              break;
            case "last-year":
              calculatedStartDate.setFullYear(today.getFullYear() - 1);
              break;
            default:
              break;
          }
          setStartDate(calculatedStartDate.toISOString().split("T")[0]);
          setEndDate(today.toISOString().split("T")[0]);
          params.startDate = calculatedStartDate.toISOString().split("T")[0];
          params.endDate = today.toISOString().split("T")[0];
        }

        const paymentsResponse = await api.get("/admin/payments", { params });
        const allPayments = paymentsResponse.data;
        setPayments(allPayments);
        setPaymentsCount(allPayments.length);

        const totalAmount = allPayments.reduce(
          (sum, payment) => sum + payment.amount,
          0
        );
        setTotalPaymentsAmount(totalAmount);

        // Fetch all students to calculate outstanding balance
        const studentsResponse = await api.get("/users", {
          params: { role: "ROLE_STUDENT" },
        });
        const students = studentsResponse.data;

        let currentAmountPaid = 0;
        let currentOutstandingBalance = 0;
        let currentOutstandingStudentsCount = 0;

        // Calculate amount paid and outstanding balance from payments
        students.forEach((student) => {
          const studentPayments = allPayments.filter(
            (p) => p.studentId === student.id
          );
          const totalPaidByStudent = studentPayments.reduce(
            (sum, p) => sum + p.amount,
            0
          );
          currentAmountPaid += totalPaidByStudent;

          if (student.balance < 0) {
            currentOutstandingBalance += Math.abs(student.balance);
            currentOutstandingStudentsCount++;
          }
        });

        setAmountPaid(currentAmountPaid);
        setOutstandingBalance(currentOutstandingBalance);
        setOutstandingStudentsCount(currentOutstandingStudentsCount);
      } catch (err) {
        console.error("Error fetching report data:", err);
        setError("Hisobot ma'lumotlarini yuklashda xatolik yuz berdi.");
      } finally {
        setLoading(false);
      }
    };

    fetchReportData();
  }, [dateRange, startDate, endDate]);

  const aggregatePaymentData = () => {
    const monthlyData = {};
    payments.forEach((payment) => {
      const month = new Date(payment.date).toLocaleString("uz-UZ", {
        month: "short",
      });
      const year = new Date(payment.date).getFullYear();
      const key = `${month} ${year}`;

      if (!monthlyData[key]) {
        monthlyData[key] = { name: month, cash: 0, card: 0, payme: 0 };
      }
      if (payment.methodPay === "Cash") {
        monthlyData[key].cash += payment.amount;
      } else if (payment.methodPay === "Card") {
        monthlyData[key].card += payment.amount;
      } else if (payment.methodPay === "Payme") {
        monthlyData[key].payme += payment.amount;
      }
    });
    return Object.values(monthlyData);
  };

  const aggregatePaymentMethodDistribution = () => {
    const methodData = { Naqd: 0, Karta: 0, Payme: 0 };
    payments.forEach((payment) => {
      if (payment.methodPay === "Cash") {
        methodData["Naqd"] += payment.amount;
      } else if (payment.methodPay === "Card") {
        methodData["Karta"] += payment.amount;
      } else if (payment.methodPay === "Payme") {
        methodData["Payme"] += payment.amount;
      }
    });
    return Object.keys(methodData).map((name) => ({
      name,
      value: methodData[name],
    }));
  };

  const aggregateStudentPaymentData = () => {
    const studentData = {};
    payments.forEach((payment) => {
      if (!studentData[payment.studentId]) {
        studentData[payment.studentId] = {
          name: payment.studentFullName,
          payments: 0,
        };
      }
      studentData[payment.studentId].payments += payment.amount;
    });
    return Object.values(studentData)
      .sort((a, b) => b.payments - a.payments)
      .slice(0, 7); // Top 7 students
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
          Hisobot ma'lumotlari yuklanmoqda...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 2, md: 4 },
        bgcolor: "#f0f2f5",
        minHeight: "100vh",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4,
          flexDirection: { xs: "column", sm: "row" },
          gap: { xs: 2, sm: 0 },
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontWeight: 700,
            color: "#263238",
            fontSize: { xs: "1.8rem", md: "2.5rem" },
          }}
        >
          To'lov hisobotlari
        </Typography>

        <Box
          sx={{
            display: "flex",
            gap: 2,
            flexDirection: { xs: "column", sm: "row" },
          }}
        >
          <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 180 } }}>
            <InputLabel id="date-range-label">Sana oralig'i</InputLabel>
            <Select
              labelId="date-range-label"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              label="Sana oralig'i"
              sx={{ borderRadius: "10px", bgcolor: "white" }}
            >
              <MenuItem value="all-time">Barcha vaqtlar</MenuItem>
              <MenuItem value="last-week">Oxirgi hafta</MenuItem>
              <MenuItem value="last-month">Oxirgi oy</MenuItem>
              <MenuItem value="last-quarter">Oxirgi chorak</MenuItem>
              <MenuItem value="last-year">Oxirgi yil</MenuItem>
              <MenuItem value="custom">Maxsus</MenuItem>
            </Select>
          </FormControl>

          {dateRange === "custom" && (
            <>
              <TextField
                size="small"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ borderRadius: "10px", bgcolor: "white" }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarTodayRounded
                        fontSize="small"
                        sx={{ mr: 1, color: "#9e9e9e" }}
                      />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: "10px" },
                }}
              />
              <TextField
                size="small"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ borderRadius: "10px", bgcolor: "white" }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarTodayRounded
                        fontSize="small"
                        sx={{ mr: 1, color: "#9e9e9e" }}
                      />
                    </InputAdornment>
                  ),
                  sx: { borderRadius: "10px" },
                }}
              />
            </>
          )}
        </Box>
      </Box>

      {error && (
        <Snackbar
          open={true}
          autoHideDuration={6000}
          onClose={() => setError(null)}
          anchorOrigin={{ vertical: "top", horizontal: "center" }}
        >
          <Alert
            onClose={() => setError(null)}
            severity="error"
            sx={{ width: "100%", borderRadius: "10px" }}
          >
            {error}
          </Alert>
        </Snackbar>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={4}
            sx={{
              p: 3,
              borderRadius: "15px",
              bgcolor: "linear-gradient(135deg, #6200ea 0%, #a1c4fd 100%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: 150,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Jami to'lovlar
              </Typography>
              <MonetizationOnRounded sx={{ fontSize: 36, opacity: 0.8 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", mt: 1 }}>
                {totalPaymentsAmount.toLocaleString()} UZS
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {startDate && endDate
                  ? `${new Date(startDate).toLocaleDateString(
                      "uz-UZ"
                    )} — ${new Date(endDate).toLocaleDateString("uz-UZ")}`
                  : "Barcha vaqtlar"}
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={4}
            sx={{
              p: 3,
              borderRadius: "15px",
              bgcolor: "linear-gradient(135deg, #00c853 0%, #b2ff59 100%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: 150,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                To'langan summa
              </Typography>
              <PaidRounded sx={{ fontSize: 36, opacity: 0.8 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", mt: 1 }}>
                {amountPaid.toLocaleString()} UZS
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {paymentsCount} ta to'lov
              </Typography>
            </Box>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={4}
            sx={{
              p: 3,
              borderRadius: "15px",
              bgcolor: "linear-gradient(135deg, #d50000 0%, #ff8a80 100%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: 150,
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Qarzdorlik
              </Typography>
              <CreditScoreRounded sx={{ fontSize: 36, opacity: 0.8 }} />
            </Box>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: "bold", mt: 1 }}>
                {outstandingBalance.toLocaleString()} UZS
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {outstandingStudentsCount} ta o'quvchi
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <Paper
            elevation={4}
            sx={{ p: 3, borderRadius: "15px", height: 450, bgcolor: "white" }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 2,
                color: "#424242",
              }}
            >
              <BarChartRounded sx={{ mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Oylik to'lovlar
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height="88%">
              <BarChart
                data={aggregatePaymentData()}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e0e0e0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  style={{ fontSize: "0.85rem", fill: "#616161" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  style={{ fontSize: "0.85rem", fill: "#616161" }}
                  tickFormatter={(value) => `${value.toLocaleString()}`}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.05)" }}
                  formatter={(value) => `${value.toLocaleString()} UZS`}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "10px" }}
                />
                <Bar
                  dataKey="cash"
                  fill="#5E35B1"
                  name="Naqd"
                  barSize={20}
                  radius={[10, 10, 0, 0]}
                />
                <Bar
                  dataKey="card"
                  fill="#00ACC1"
                  name="Karta"
                  barSize={20}
                  radius={[10, 10, 0, 0]}
                />
                <Bar
                  dataKey="payme"
                  fill="#FFB300"
                  name="Payme"
                  barSize={20}
                  radius={[10, 10, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          {" "}
          {/* md={5} ni md={7} ga o'zgartirdim */}
          <Paper
            elevation={4}
            sx={{ p: 3, borderRadius: "15px", height: 450, bgcolor: "white" }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 2,
                color: "#424242",
              }}
            >
              <PieChartRounded sx={{ mr: 1 }} />
              <Typography
                variant="h6"
                sx={{ fontWeight: 600, color: "black", fontSize: "1.2rem" }}
              >
                To'lov usullari
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height="88%">
              <PieChart>
                <Pie
                  data={aggregatePaymentMethodDistribution()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  animationDuration={800}
                  animationEasing="ease-out"
                >
                  {aggregatePaymentMethodDistribution().map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => `${value.toLocaleString()} UZS`}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "10px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={7}>
          <Paper
            elevation={4}
            sx={{ p: 3, borderRadius: "15px", height: 450, bgcolor: "white" }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 2,
                color: "#424242",
              }}
            >
              <MonetizationOnRounded sx={{ mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Eng ko'p to'lov qilgan o'quvchilar
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height="88%">
              <BarChart
                data={aggregateStudentPaymentData()}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 50, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#e0e0e0"
                />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  style={{ fontSize: "0.85rem", fill: "#616161" }}
                  tickFormatter={(value) => `${value.toLocaleString()}`}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  width={100}
                  style={{ fontSize: "0.85rem", fill: "#616161" }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.05)" }}
                  formatter={(value) => `${value.toLocaleString()} UZS`}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "10px" }}
                />
                <Bar
                  dataKey="payments"
                  fill="#29B6F6"
                  name="To'lov miqdori (UZS)"
                  barSize={20}
                  radius={[0, 10, 10, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper
            elevation={4}
            sx={{ p: 3, borderRadius: "15px", height: 450, bgcolor: "white" }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: 2,
                color: "#424242",
              }}
            >
              <CalendarTodayRounded sx={{ mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                To'lovlar dinamikasi
              </Typography>
            </Box>
            <ResponsiveContainer width="100%" height="88%">
              <LineChart
                data={aggregatePaymentData()}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e0e0e0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  style={{ fontSize: "0.85rem", fill: "#616161" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  style={{ fontSize: "0.85rem", fill: "#616161" }}
                  tickFormatter={(value) => `${value.toLocaleString()}`}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.05)" }}
                  formatter={(value) => `${value.toLocaleString()} UZS`}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "10px" }}
                />
                <Line
                  type="monotone"
                  dataKey="cash"
                  stroke="#5E35B1"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Naqd"
                />
                <Line
                  type="monotone"
                  dataKey="card"
                  stroke="#00ACC1"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Karta"
                />
                <Line
                  type="monotone"
                  dataKey="payme"
                  stroke="#FFB300"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Payme"
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Reports;
