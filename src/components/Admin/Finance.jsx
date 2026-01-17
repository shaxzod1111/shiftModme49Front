import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Drawer,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Chip,
  Paper,
  IconButton,
  Avatar,
  InputAdornment,
  Grid,
} from "@mui/material";
import {
  AddRounded,
  SearchRounded,
  CloseRounded,
  AttachMoneyRounded,
  CreditCardRounded,
  PaymentRounded,
  CalendarTodayRounded,
  ChatBubbleOutlineRounded,
  AccountBalanceWalletRounded,
  ReceiptLongRounded,
  TrendingUpRounded,
  TrendingDownRounded,
  FilterListRounded,
} from "@mui/icons-material";
import api from "../../services/api";

const Finance = () => {
  const [paymentSidebarOpen, setPaymentSidebarOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [paymentData, setPaymentData] = useState({
    amount: "",
    paymentMethod: "cash",
    date: "",
    comment: "",
  });
  const [allPayments, setAllPayments] = useState([]); // Barcha to'lovlar
  const [studentsWithFinance, setStudentsWithFinance] = useState([]); // Hisoblangan talabalar moliyasi

  useEffect(() => {
    fetchPaymentsAndCalculateFinance();
  }, []);

  const fetchPaymentsAndCalculateFinance = async () => {
    try {
      const paymentsResponse = await api.get("/admin/payments"); // Barcha to'lovlarni olamiz
      setAllPayments(paymentsResponse.data);

      // Talabalar moliyasini hisoblash funksiyasi
      const calculateFinance = (payments) => {
        const studentMap = new Map();

        payments.forEach((payment) => {
          const { studentId, studentFullName, amount, date, methodPay } =
            payment;

          if (!studentMap.has(studentId)) {
            // Har bir talaba uchun dastlabki ma'lumotlar
            studentMap.set(studentId, {
              id: studentId,
              name: studentFullName,
              avatar: studentFullName.charAt(0).toUpperCase(), // Avatarga ismning birinchi harfi
              balance: 0, // Kurs narxi (buni siz serverdan talabalar ma'lumotidan olishingiz kerak)
              paid: 0,
              remaining: 0,
              status: "unpaid",
              lastPayment: date
                ? new Date(date).toLocaleDateString()
                : "Mavjud Emas",
            });
          }

          const student = studentMap.get(studentId);
          student.paid += amount;
          if (
            date &&
            (!student.lastPayment ||
              new Date(date) > new Date(student.lastPayment))
          ) {
            student.lastPayment = new Date(date).toLocaleDateString();
          }

          student.balance = 1000;
        });

        studentMap.forEach((student) => {
          student.remaining = student.balance - student.paid;
          if (student.remaining <= 0) {
            student.status = "paid";
          } else if (student.paid > 0 && student.paid < student.balance) {
            student.status = "partial";
          } else {
            student.status = "unpaid";
          }
        });

        return Array.from(studentMap.values());
      };

      const calculatedStudents = calculateFinance(paymentsResponse.data);
      setStudentsWithFinance(calculatedStudents);
    } catch (error) {
      console.error("Moliya ma'lumotlarini olishda xato:", error);
      alert("Moliya ma'lumotlarini yuklashda xatolik yuz berdi.");
    }
  };

  const filteredStudents = useMemo(() => {
    return studentsWithFinance.filter((student) => {
      const matchesSearch = student.name
        .toLowerCase()
        .includes(searchText.toLowerCase());
      const matchesFilter =
        filterStatus === "all" || student.status === filterStatus;
      return matchesSearch && matchesFilter;
    });
  }, [studentsWithFinance, searchText, filterStatus]);

  const handlePaymentClick = (student) => {
    setSelectedStudent(student);
    setPaymentData({
      amount: student.remaining > 0 ? student.remaining.toString() : "",
      paymentMethod: "cash",
      date: new Date().toISOString().split("T")[0],
      comment: "",
    });
    setPaymentSidebarOpen(true);
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    setPaymentData({ ...paymentData, [name]: value });
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const newPayment = {
      studentId: selectedStudent.id,
      studentFullName: selectedStudent.name,
      methodPay: paymentData.paymentMethod,
      amount: parseInt(paymentData.amount),
      date: paymentData.date,
      comment: paymentData.comment,
    };

    try {
      await api.post("/admin/payments", newPayment);
      alert(
        `${selectedStudent.name} uchun $${paymentData.amount} miqdorida to'lov qabul qilindi.`
      );
      setPaymentSidebarOpen(false);
      fetchPaymentsAndCalculateFinance(); // Ma'lumotlarni qayta yuklash
    } catch (error) {
      console.error("To'lovni yuborishda xato:", error);
      alert(
        "To'lovni qayd etishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring."
      );
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "paid":
        return { color: "#2e7d32", bgcolor: "#e8f5e9" }; // Yashil
      case "partial":
        return { color: "#ef6c00", bgcolor: "#fff3e0" }; // Oranj
      case "unpaid":
        return { color: "#c62828", bgcolor: "#ffebee" }; // Qizil
      default:
        return { color: "#616161", bgcolor: "#f5f5f5" }; // Kulrang
    }
  };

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
          Talaba Moliyasi Umumiy Ko'rinishi
        </Typography>
        <Button
          variant="contained"
          startIcon={<ReceiptLongRounded />}
          sx={{
            bgcolor: "#607d8b",
            "&:hover": { bgcolor: "#455a64", transform: "translateY(-1px)" },
            boxShadow: "0 4px 10px rgba(0, 0, 0, 0.15)",
            borderRadius: "10px",
            py: 1.2,
            px: 3,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          Hisobot Yaratish
        </Button>
      </Box>

      <Paper
        elevation={4}
        sx={{
          p: { xs: 2, md: 3 },
          mb: 4,
          display: "flex",
          gap: { xs: 2, md: 3 },
          alignItems: "center",
          borderRadius: "15px",
          bgcolor: "#ffffff",
          flexDirection: { xs: "column", sm: "row" },
        }}
      >
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Talabalarni ismi bo'yicha qidirish..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded sx={{ color: "#9e9e9e", mr: 1 }} />
              </InputAdornment>
            ),
            endAdornment: searchText && (
              <InputAdornment position="end">
                <IconButton onClick={() => setSearchText("")} size="small">
                  <CloseRounded fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
            sx: { borderRadius: "10px" },
          }}
          sx={{ flex: 1, maxWidth: { sm: 400, md: 500 } }}
        />

        <FormControl sx={{ minWidth: { xs: "100%", sm: 180 } }}>
          <InputLabel>To'lov Holati</InputLabel>
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            label="To'lov Holati"
            sx={{ borderRadius: "10px" }}
          >
            <MenuItem value="all">
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <FilterListRounded fontSize="small" /> Barcha Holatlar
              </Box>
            </MenuItem>
            <MenuItem value="paid">
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <TrendingUpRounded fontSize="small" color="success" /> To'langan
              </Box>
            </MenuItem>
            <MenuItem value="partial">
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <AccountBalanceWalletRounded fontSize="small" color="warning" />{" "}
                Qisman To'langan
              </Box>
            </MenuItem>
            <MenuItem value="unpaid">
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <TrendingDownRounded fontSize="small" color="error" />{" "}
                To'lanmagan
              </Box>
            </MenuItem>
          </Select>
        </FormControl>
      </Paper>

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: "15px",
          overflow: "hidden",
          boxShadow: "0 8px 25px rgba(0,0,0,0.1)",
        }}
      >
        <Table>
          <TableHead sx={{ bgcolor: "#eceff1" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700, color: "#455a64", py: 1.8 }}>
                Talaba
              </TableCell>
              <TableCell
                sx={{ fontWeight: 700, color: "#455a64", py: 1.8 }}
                align="right"
              >
                Kurs Narxi
              </TableCell>
              <TableCell
                sx={{ fontWeight: 700, color: "#455a64", py: 1.8 }}
                align="right"
              >
                To'langan Miqdor
              </TableCell>
              <TableCell
                sx={{ fontWeight: 700, color: "#455a64", py: 1.8 }}
                align="right"
              >
                Qolgan Miqdor
              </TableCell>
              <TableCell sx={{ fontWeight: 700, color: "#455a64", py: 1.8 }}>
                Holat
              </TableCell>
              <TableCell sx={{ fontWeight: 700, color: "#455a64", py: 1.8 }}>
                Oxirgi To'lov
              </TableCell>
              <TableCell
                sx={{ fontWeight: 700, color: "#455a64", py: 1.8 }}
                align="center"
              >
                Harakatlar
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <TableRow
                  key={student.id}
                  sx={{
                    "&:nth-of-type(odd)": { bgcolor: "#fcfdff" },
                    "&:hover": { bgcolor: "#f5f8fb", cursor: "pointer" },
                  }}
                >
                  <TableCell sx={{ py: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar
                        sx={{
                          bgcolor: "#546e7a",
                          width: 38,
                          height: 38,
                          fontSize: "1rem",
                        }}
                      >
                        {student.avatar}
                      </Avatar>
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 500, color: "#37474f" }}
                      >
                        {student.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#424242" }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      ${student.balance.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#424242" }}>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, color: "#2e7d32" }}
                    >
                      ${student.paid.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ color: "#424242" }}>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, color: "#c62828" }}
                    >
                      ${student.remaining.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 1.5 }}>
                    <Chip
                      label={
                        student.status.charAt(0).toUpperCase() +
                        student.status.slice(1)
                      }
                      size="small"
                      sx={{
                        ...getStatusColor(student.status),
                        fontWeight: 600,
                        borderRadius: "6px",
                        px: 1,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: "#616161", py: 1.5 }}>
                    <Typography variant="body2">
                      {student.lastPayment || "Mavjud Emas"}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ py: 1.5 }}>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => handlePaymentClick(student)}
                      startIcon={<AddRounded />}
                      disabled={student.status === "paid"}
                      sx={{
                        bgcolor: "#66bb6a",
                        "&:hover": {
                          bgcolor: "#43a047",
                          transform: "translateY(-1px)",
                        },
                        borderRadius: "8px",
                        textTransform: "none",
                        boxShadow: "0 2px 5px rgba(0, 0, 0, 0.1)",
                        fontWeight: 600,
                      }}
                    >
                      To'lovni Qayd Etish
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  align="center"
                  sx={{ py: 3, color: "#757575" }}
                >
                  Ma'lumotlar topilmadi.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Drawer
        anchor="right"
        open={paymentSidebarOpen}
        onClose={() => setPaymentSidebarOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 500 },
            p: { xs: 2, md: 4 },
            borderTopLeftRadius: { xs: "15px", sm: 0 },
            borderBottomLeftRadius: { xs: "15px", sm: 0 },
            boxShadow: "-5px 0 15px rgba(0,0,0,0.1)",
            bgcolor: "#fcfdff",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
            pb: 2,
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 700, color: "#263238" }}>
            Yangi To'lovni Qayd Etish
          </Typography>
          <IconButton
            onClick={() => setPaymentSidebarOpen(false)}
            sx={{ color: "#616161" }}
          >
            <CloseRounded />
          </IconButton>
        </Box>

        {selectedStudent && (
          <>
            <Paper
              elevation={2}
              sx={{
                mb: 3,
                p: 2.5,
                bgcolor: "#e3f2fd",
                borderRadius: "10px",
                display: "flex",
                alignItems: "center",
                gap: 2,
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              }}
            >
              <Avatar
                sx={{
                  bgcolor: "#2196f3",
                  width: 50,
                  height: 50,
                  fontSize: "1.5rem",
                }}
              >
                {selectedStudent.avatar}
              </Avatar>
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 600, color: "#1976d2", mb: 0.5 }}
                >
                  {selectedStudent.name}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <AccountBalanceWalletRounded
                    sx={{ fontSize: "1rem", color: "#64b5f6" }}
                  />
                  <Typography
                    variant="body2"
                    sx={{ color: "#42a5f5", fontWeight: 500 }}
                  >
                    Qoldiq:{" "}
                    <span style={{ fontWeight: "bold" }}>
                      ${selectedStudent.remaining.toLocaleString()}
                    </span>
                  </Typography>
                </Box>
              </Box>
            </Paper>

            <form onSubmit={handlePaymentSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Miqdor"
                    name="amount"
                    type="number"
                    value={paymentData.amount}
                    onChange={handlePaymentChange}
                    margin="normal"
                    required
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "10px" },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <AttachMoneyRounded sx={{ color: "#757575" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl
                    fullWidth
                    margin="normal"
                    required
                    variant="outlined"
                  >
                    <InputLabel>To'lov Usuli</InputLabel>
                    <Select
                      name="paymentMethod"
                      value={paymentData.paymentMethod}
                      onChange={handlePaymentChange}
                      label="To'lov Usuli"
                      sx={{ borderRadius: "10px" }}
                    >
                      <MenuItem value="cash">
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <AttachMoneyRounded fontSize="small" /> Naqd Pul
                        </Box>
                      </MenuItem>
                      <MenuItem value="card">
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <CreditCardRounded fontSize="small" /> Karta
                        </Box>
                      </MenuItem>
                      <MenuItem value="payme">
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <PaymentRounded fontSize="small" /> Payme
                        </Box>
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="To'lov Sanasi"
                    name="date"
                    type="date"
                    value={paymentData.date}
                    onChange={handlePaymentChange}
                    margin="normal"
                    required
                    InputLabelProps={{ shrink: true }}
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "10px" },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarTodayRounded sx={{ color: "#757575" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Qo'shimcha Izohlar (Ixtiyoriy)"
                    name="comment"
                    value={paymentData.comment}
                    onChange={handlePaymentChange}
                    margin="normal"
                    multiline
                    rows={4}
                    variant="outlined"
                    sx={{
                      "& .MuiOutlinedInput-root": { borderRadius: "10px" },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment
                          position="start"
                          sx={{ alignSelf: "flex-start", mt: 2 }}
                        >
                          <ChatBubbleOutlineRounded sx={{ color: "#757575" }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>

              <Box
                sx={{
                  mt: 4,
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 2,
                  pt: 2,
                  borderTop: "1px solid #eee",
                }}
              >
                <Button
                  variant="outlined"
                  onClick={() => setPaymentSidebarOpen(false)}
                  sx={{
                    borderColor: "#b0bec5",
                    color: "#607d8b",
                    "&:hover": { borderColor: "#78909c", bgcolor: "#eceff1" },
                    borderRadius: "8px",
                    px: 3,
                    fontWeight: 600,
                  }}
                >
                  Bekor Qilish
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  sx={{
                    bgcolor: "#2196f3",
                    "&:hover": {
                      bgcolor: "#1976d2",
                      transform: "translateY(-1px)",
                    },
                    borderRadius: "8px",
                    boxShadow: "0 4px 12px rgba(33, 150, 243, 0.25)",
                    px: 3,
                    fontWeight: 600,
                    textTransform: "none",
                  }}
                >
                  To'lovni Tasdiqlash
                </Button>
              </Box>
            </form>
          </>
        )}
      </Drawer>
    </Box>
  );
};

export default Finance;
