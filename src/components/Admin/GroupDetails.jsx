import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Checkbox,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Avatar,
  LinearProgress,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Button,
} from "@mui/material";
import {
  Person,
  CheckCircleRounded,
  CancelRounded,
  EditRounded,
  PrintRounded,
  SaveRounded,
  ArrowBackRounded,
  InfoRounded,
  FactCheckRounded,
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import dayjs from "dayjs";

const GroupDetails = () => {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const [group, setGroup] = useState([]);
  const [days, setDays] = useState([]);

  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getFullDayName = () => {
    api.get("/days").then((response) => {
      setDays(response.data);
    });
  };

  function getAttendanceDates(startDateString, endDateString) {
    let attendanceDates = [];
    let currentDay = new Date(startDateString);
    const endDate = new Date(endDateString);

    currentDay.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    while (currentDay.getTime() <= endDate.getTime()) {
      attendanceDates.push(currentDay.toISOString().slice(0, 10)); // YYYY-MM-DD formatida saqlash
      currentDay.setDate(currentDay.getDate() + 1); // Keyingi kunga o'tish
    }
    return attendanceDates;
  }

  useEffect(() => {
    const fetchGroupAndAttendance = async () => {
      if (!groupId) {
        setLoading(false);
        setError("Guruh ID topilmadi!");
        return;
      }

      try {
        const groupRes = await api.get(`/groups/${groupId}`);
        const fetchedGroup = groupRes.data;

        let displayDays = [];
        if (fetchedGroup.days === "Har Kuni") {
          displayDays = [
            "Dushanba",
            "Seshanba",
            "Chorshanba",
            "Payshanba",
            "Juma",
            "Shanba",
            "Yakshanba",
          ];
        } else if (fetchedGroup.days) {
          displayDays = fetchedGroup.days.split("-").map(getFullDayName);
        }

        setGroup({ ...fetchedGroup, displayDays });

        const currentAttendanceDates = getAttendanceDates(fetchedGroup);

        const today = dayjs();
        const startDate = dayjs(
          fetchedGroup.startDate || today.subtract(1, "month")
        ).format("YYYY-MM-DD");
        const endDate = dayjs(
          fetchedGroup.endDate || today.add(1, "month")
        ).format("YYYY-MM-DD");

        const attendanceRes = await api.get(
          `/attendance/group/${groupId}/summary`,
          {
            params: { startDate, endDate },
          }
        );
        const fetchedAttendanceSummary = attendanceRes.data;

        const newAttendance = {};
        if (fetchedGroup.students) {
          fetchedGroup.students.forEach((student) => {
            newAttendance[student.id] = {};
          });
        }

        Object.keys(fetchedAttendanceSummary).forEach((dateStr) => {
          const dateAttendance = fetchedAttendanceSummary[dateStr];
          Object.keys(dateAttendance).forEach((studentId) => {
            if (!newAttendance[studentId]) {
              newAttendance[studentId] = {};
            }
            newAttendance[studentId][dateStr] = dateAttendance[studentId];
          });
        });

        setAttendance(newAttendance);
      } catch (err) {
        console.error(
          "Guruh yoki davomat ma'lumotlarini yuklashda xato yuz berdi:",
          err
        );
        setError(
          "Ma'lumotlarni yuklashda xato yuz berdi. Iltimos, keyinroq urinib ko'ring."
        );
        setGroup(null);
      } finally {
        setLoading(false);
      }
    };

    fetchGroupAndAttendance();
  }, [groupId]);

  const handleAttendanceChange = (studentId, date) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [date]: !prev[studentId]?.[date],
      },
    }));
  };

  const saveAttendance = async () => {
    if (!group || !group.students) return;

    try {
      const attendanceRecordsToSave = [];
      Object.keys(attendance).forEach((studentId) => {
        Object.keys(attendance[studentId]).forEach((dateStr) => {
          const isPresent = attendance[studentId][dateStr];
          attendanceRecordsToSave.push({
            studentId: parseInt(studentId),
            groupId: group.id,
            date: dateStr,
            present: isPresent,
            comment: "",
          });
        });
      });

      for (const record of attendanceRecordsToSave) {
        await api.post("/attendance", record);
      }

      alert("Davomat muvaffaqiyatli saqlandi!");
    } catch (err) {
      console.error(
        "Davomatni saqlashda xato yuz berdi:",
        err.response?.data || err.message
      );
      alert(
        "Davomatni saqlashda xato yuz berdi: " +
          (err.response?.data?.message || err.message)
      );
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          p: 3,
          textAlign: "center",
          bgcolor: "#f5f7fa",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LinearProgress color="primary" sx={{ mb: 2, width: "80%" }} />
        <Typography variant="body1" color="text.secondary">
          Guruh ma'lumotlari yuklanmoqda...
        </Typography>
      </Box>
    );
  }

  if (error || !group) {
    return (
      <Box
        sx={{
          p: 4,
          textAlign: "center",
          bgcolor: "#f5f7fa",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="h5" color="error" gutterBottom sx={{ mb: 3 }}>
          {error || "Guruh ma'lumotlari topilmadi!"}
        </Typography>
        <Button
          variant="contained"
          startIcon={<ArrowBackRounded />}
          onClick={() => navigate(-1)}
          sx={{
            bgcolor: "#424242",
            "&:hover": { bgcolor: "#555" },
            borderRadius: "8px",
            py: 1.2,
            px: 3,
            textTransform: "none",
            fontSize: "1rem",
          }}
        >
          Guruhlarga qaytish
        </Button>
      </Box>
    );
  }

  const currentAttendanceDates = getAttendanceDates(group);

  const calculateStats = () => {
    let present = 0;
    let totalPossible = 0;

    if (!group.students || !currentAttendanceDates) {
      return { present: 0, absent: 0, total: 0, percentage: 0 };
    }

    group.students.forEach((student) => {
      currentAttendanceDates.forEach((date) => {
        totalPossible++;
        if (attendance[student.id]?.[date]) {
          present++;
        }
      });
    });

    return {
      present,
      absent: totalPossible - present,
      total: totalPossible,
      percentage:
        totalPossible > 0 ? Math.round((present / totalPossible) * 100) : 0,
    };
  };

  const stats = calculateStats();

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, bgcolor: "#f5f7fa", minHeight: "100vh" }}>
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
            textAlign: { xs: "center", sm: "left" },
          }}
        >
          {group.name || "Guruh tafsilotlari"}
          {group.grant && (
            <Chip
              label={group.grant}
              color="success"
              size="medium"
              sx={{
                ml: { xs: 0, sm: 2 },
                mt: { xs: 1, sm: 0 },
                fontWeight: 600,
              }}
            />
          )}
        </Typography>

        <Box sx={{ display: "flex", gap: { xs: 1, sm: 1.5 } }}>
          <Tooltip title="Davomatni saqlash">
            <IconButton
              color="primary"
              onClick={saveAttendance}
              sx={{
                bgcolor: "white",
                "&:hover": { bgcolor: "#f0f0f0" },
                borderRadius: "10px",
                p: { xs: 1, sm: 1.2 },
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              }}
            >
              <SaveRounded />
            </IconButton>
          </Tooltip>
          <Tooltip title="Chop etish">
            <IconButton
              color="secondary"
              sx={{
                bgcolor: "white",
                "&:hover": { bgcolor: "#f0f0f0" },
                borderRadius: "10px",
                p: { xs: 1, sm: 1.2 },
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              }}
            >
              <PrintRounded />
            </IconButton>
          </Tooltip>
          <Tooltip title="Guruhni tahrirlash">
            <IconButton
              color="info"
              sx={{
                bgcolor: "white",
                "&:hover": { bgcolor: "#f0f0f0" },
                borderRadius: "10px",
                p: { xs: 1, sm: 1.2 },
                boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              }}
            >
              <EditRounded />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: 3,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <Box sx={{ flex: 1, maxWidth: { md: 450 }, width: "100%" }}>
          <Card
            elevation={4}
            sx={{
              mb: 3,
              borderRadius: "15px",
              bgcolor: "white",
              boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  mb: 2,
                  color: "#424242",
                }}
              >
                <InfoRounded sx={{ mr: 1, color: "#5c6bc0" }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Guruh ma'lumotlari
                </Typography>
              </Box>

              <List disablePadding>
                <ListItem sx={{ py: 1.5 }}>
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="text.secondary">
                        Kurs
                      </Typography>
                    }
                    secondary={
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 500, color: "#333" }}
                      >
                        {group.courseName || "Ko'rsatilmagan"}
                      </Typography>
                    }
                  />
                </ListItem>
                <Divider component="li" light />

                <ListItem sx={{ py: 1.5 }}>
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="text.secondary">
                        O'qituvchi
                      </Typography>
                    }
                    secondary={
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 500, color: "#333" }}
                      >
                        {group.teacherName || "Ko'rsatilmagan"}
                      </Typography>
                    }
                  />
                </ListItem>
                <Divider component="li" light />

                <ListItem sx={{ py: 1.5 }}>
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="text.secondary">
                        Dars kunlari
                      </Typography>
                    }
                    secondary={
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 500, color: "#333" }}
                      >
                        {group.displayDays?.join(", ") || "Ko'rsatilmagan"}
                      </Typography>
                    }
                  />
                </ListItem>
                <Divider component="li" light />

                <ListItem sx={{ py: 1.5 }}>
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="text.secondary">
                        Sanasi
                      </Typography>
                    }
                    secondary={
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 500, color: "#333" }}
                      >
                        {group.startDate && group.endDate
                          ? `${dayjs(group.startDate).format(
                              "DD.MM.YYYY"
                            )} - ${dayjs(group.endDate).format("DD.MM.YYYY")}`
                          : "Ko'rsatilmagan"}
                      </Typography>
                    }
                  />
                </ListItem>
                <Divider component="li" light />

                <ListItem sx={{ py: 1.5 }}>
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="text.secondary">
                        Davomiyligi
                      </Typography>
                    }
                    secondary={
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 500, color: "#333" }}
                      >
                        {group.startDate && group.endDate
                          ? `${dayjs(group.endDate).diff(
                              dayjs(group.startDate),
                              "month"
                            )} oy`
                          : "Ko'rsatilmagan"}
                      </Typography>
                    }
                  />
                </ListItem>
                <Divider component="li" light />

                <ListItem sx={{ py: 1.5 }}>
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="text.secondary">
                        Xona
                      </Typography>
                    }
                    secondary={
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 500, color: "#333" }}
                      >
                        {group.roomName || "Ko'rsatilmagan"}
                      </Typography>
                    }
                  />
                </ListItem>
                <Divider component="li" light />

                <ListItem sx={{ py: 1.5 }}>
                  <ListItemText
                    primary={
                      <Typography variant="body2" color="text.secondary">
                        Teglar
                      </Typography>
                    }
                    secondary={
                      group.tags?.length > 0 ? (
                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            mt: 1,
                            flexWrap: "wrap",
                          }}
                        >
                          {group.tags.map((tag, index) => (
                            <Chip
                              key={index}
                              label={tag}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor: "#90caf9",
                                color: "#2196f3",
                                fontWeight: 500,
                              }}
                            />
                          ))}
                        </Box>
                      ) : (
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: 500, color: "#757575" }}
                        >
                          Teglar yo'q
                        </Typography>
                      )
                    }
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          <Card
            elevation={4}
            sx={{
              borderRadius: "15px",
              bgcolor: "white",
              boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            }}
          >
            <CardContent>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  mb: 2,
                  color: "#424242",
                }}
              >
                <FactCheckRounded sx={{ mr: 1, color: "#4caf50" }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Davomat xulosasi
                </Typography>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 0.5 }}
                >
                  Umumiy davomat:{" "}
                  <Typography
                    component="span"
                    variant="body1"
                    sx={{ fontWeight: 600 }}
                  >
                    {stats.percentage}%
                  </Typography>
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={stats.percentage}
                  sx={{
                    height: 10,
                    borderRadius: 5,
                    bgcolor: "#e0e0e0",
                    "& .MuiLinearProgress-bar": {
                      bgcolor:
                        stats.percentage >= 75
                          ? "#4CAF50"
                          : stats.percentage >= 50
                          ? "#FFC107"
                          : "#F44336",
                    },
                  }}
                />
              </Box>

              <Box
                sx={{ display: "flex", justifyContent: "space-around", mt: 2 }}
              >
                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="h5"
                    sx={{ color: "#4CAF50", fontWeight: 700 }}
                  >
                    {stats.present}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Qatnashgan
                  </Typography>
                </Box>

                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="h5"
                    sx={{ color: "#F44336", fontWeight: 700 }}
                  >
                    {stats.absent}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Qatnashmagan
                  </Typography>
                </Box>

                <Box sx={{ textAlign: "center" }}>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 700, color: "#333" }}
                  >
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Jami
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: 2, width: "100%" }}>
          <Paper
            elevation={4}
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: "15px",
              bgcolor: "white",
              boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
            }}
          >
            <Typography
              variant="h6"
              gutterBottom
              sx={{ fontWeight: 600, color: "#424242", mb: 2 }}
            >
              O'quvchilar davomati
            </Typography>

            <Box sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ bgcolor: "#f5f7fa" }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: "#555" }}>
                      O'quvchi
                    </TableCell>
                    {currentAttendanceDates.map((date) => (
                      <TableCell
                        key={date}
                        align="center"
                        sx={{ fontWeight: 600, color: "#555" }}
                      >
                        {dayjs(date).format("MMM DD")}
                      </TableCell>
                    ))}
                    <TableCell
                      align="center"
                      sx={{ fontWeight: 600, color: "#555" }}
                    >
                      Xulosa
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {group.students?.length > 0 ? (
                    group.students.map((student) => {
                      const studentAttendanceSummary =
                        attendance[student.id] || {};
                      const presentDaysCount = currentAttendanceDates.filter(
                        (date) => studentAttendanceSummary[date]
                      ).length;
                      const totalPossibleDays = currentAttendanceDates.length;
                      const studentAttendancePercentage =
                        totalPossibleDays > 0
                          ? Math.round(
                              (presentDaysCount / totalPossibleDays) * 100
                            )
                          : 0;

                      return (
                        <TableRow
                          key={student.id}
                          sx={{ "&:nth-of-type(odd)": { bgcolor: "#fdfdfd" } }}
                        >
                          <TableCell>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                              <Avatar
                                sx={{
                                  mr: 2,
                                  bgcolor: "#e3f2fd",
                                  color: "#2196f3",
                                  border: "1px solid #bbdefb",
                                }}
                              >
                                <Person />
                              </Avatar>
                              <Box>
                                <Typography
                                  variant="body1"
                                  sx={{ fontWeight: 500 }}
                                >
                                  {student.fullName}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  {student.phone}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>

                          {currentAttendanceDates.map((date) => (
                            <TableCell key={date} align="center">
                              <Checkbox
                                checked={!!attendance[student.id]?.[date]}
                                onChange={() =>
                                  handleAttendanceChange(student.id, date)
                                }
                                icon={
                                  <CancelRounded
                                    sx={{
                                      color: "#ef5350",
                                      fontSize: { xs: 26, sm: 30 },
                                    }}
                                  />
                                }
                                checkedIcon={
                                  <CheckCircleRounded
                                    sx={{
                                      color: "#66bb6a",
                                      fontSize: { xs: 26, sm: 30 },
                                    }}
                                  />
                                }
                                sx={{ p: { xs: 0.5, sm: 1 } }}
                              />
                            </TableCell>
                          ))}

                          <TableCell align="center">
                            <Typography
                              variant="body1"
                              sx={{
                                fontWeight: 600,
                                color:
                                  studentAttendancePercentage >= 75
                                    ? "#4CAF50"
                                    : studentAttendancePercentage >= 50
                                    ? "#FFC107"
                                    : "#F44336",
                              }}
                            >
                              {studentAttendancePercentage}%
                            </Typography>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={(currentAttendanceDates.length || 0) + 2}
                        align="center"
                        sx={{ py: 4 }}
                      >
                        <Typography variant="body1" color="text.secondary">
                          Bu guruhda o'quvchilar topilmadi.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default GroupDetails;
