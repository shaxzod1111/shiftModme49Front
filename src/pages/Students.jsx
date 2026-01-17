import React, { useState, useEffect } from "react";
import api from "../services/api";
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
} from "@mui/material";
import {
  Add,
  Edit,
  Delete,
  Search,
  Close,
  Person,
  Phone,
  Cake,
} from "@mui/icons-material";

const Students = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [users, setUsers] = useState([]);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const initialFormData = {
    phone: "+998",
    fullName: "",
    dateOfBirth: "",
    gender: "",
    comment: "",
    password: "defaultPassword123",
  };
  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    fetchUsers();
  }, []);

  function fetchUsers() {
    api
      .get("/users", { params: { role: "ROLE_STUDENT" } })
      .then((res) => {
        setUsers(res.data);
      })
      .catch((err) => console.error("Error fetching users:", err));
  }

  function deleteStudent(id) {
    api
      .delete(`/users/${id}`)
      .then(() => {
        fetchUsers();
      })
      .catch((err) => console.error("Error deleting student:", err));
  }

  const filteredUsers = users.filter(
    (user) =>
      user.fullName.toLowerCase().includes(searchText.toLowerCase()) ||
      user.phone.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      const prefix = "+998";
      let currentFullPhone = formData.phone;
      let userInput = value;

      if (userInput.startsWith(prefix)) {
        const inputSuffix = userInput.substring(prefix.length);
        const numericSuffix = inputSuffix.replace(/\D/g, "");
        setFormData({ ...formData, phone: prefix + numericSuffix });
      } else {
        let oldSuffix = "";
        if (currentFullPhone.startsWith(prefix)) {
          oldSuffix = currentFullPhone
            .substring(prefix.length)
            .replace(/\D/g, "");
        }

        const pastedNumbers = userInput.replace(/\D/g, "");
        let newSuffixToUse = oldSuffix;

        if (
          userInput.length > 0 &&
          !prefix.startsWith(userInput) &&
          pastedNumbers.length > 0
        ) {
          if (prefix === "+998" && pastedNumbers.startsWith("998")) {
            newSuffixToUse = pastedNumbers.substring(3);
          } else {
            newSuffixToUse = pastedNumbers;
          }
        }
        setFormData({ ...formData, phone: prefix + newSuffixToUse });
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleOpenAddDrawer = () => {
    setEditingStudentId(null);
    setFormData(initialFormData);
    setSidebarOpen(true);
  };

  const handleOpenEditDrawer = (student) => {
    setEditingStudentId(student.id);
    setFormData({
      phone: student.phone || "+998",
      fullName: student.fullName || "",
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split("T")[0] : "",
      gender: student.gender || "",
      comment: student.comment || "",
      groupId: student.groupId || null,
    });
    setSidebarOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const studentData = { ...formData };

    if (editingStudentId) {
      api
        .put(`/users/${editingStudentId}`, studentData)
        .then(() => {
          fetchUsers();
          setSidebarOpen(false);
          setEditingStudentId(null);
          setFormData(initialFormData);
        })
        .catch((err) =>
          console.error(
            "Error updating student:",
            err.response ? err.response.data : err
          )
        );
    } else {
      api
        .post("/users", studentData, { params: { role: "ROLE_STUDENT" } })
        .then((res) => {
          fetchUsers();
          setSidebarOpen(false);
          setFormData(initialFormData);
        })
        .catch((err) =>
          console.error(
            "Error creating student:",
            err.response ? err.response.data : err
          )
        );
    }
  };

  const handleCloseDrawer = () => {
    setSidebarOpen(false);
    setEditingStudentId(null);
    setFormData(initialFormData);
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold" }}>
          Students
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAddDrawer}
        >
          Add Student
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search by name or phone..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          InputProps={{
            startAdornment: <Search sx={{ mr: 1 }} />,
            endAdornment: searchText && (
              <IconButton onClick={() => setSearchText("")} size="small">
                <Close fontSize="small" />
              </IconButton>
            ),
          }}
        />
      </Paper>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
              <TableCell sx={{ fontWeight: "bold" }}>Id</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Name</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Phone</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Group</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Teacher</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Training Dates</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Balance</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Comment</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredUsers.map((user, index) => (
              <TableRow key={user.id} hover>
                <TableCell>{index + 1}</TableCell>
                <TableCell>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar sx={{ bgcolor: "primary.main" }}>
                      {user.fullName ? user.fullName.charAt(0) : "S"}
                    </Avatar>
                    {user.fullName}
                  </Box>
                </TableCell>
                <TableCell>{user.phone}</TableCell>
                <TableCell>
                  <Chip
                    label={user.groupName || "None"}
                    color={user.groupName ? "primary" : "default"}
                  />
                </TableCell>
                <TableCell>{user.groupTeacherFullName || "None"}</TableCell>
                <TableCell>
                  {user.groupStartDate && user.groupEndDate
                    ? `${user.groupStartDate} - ${user.groupEndDate}`
                    : "None"}
                </TableCell>
                <TableCell>
                  <Chip
                    label={user.balance != null ? `$${user.balance}` : "$0"}
                    sx={{
                      backgroundColor:
                        user.balance === 0 || user.balance == null
                          ? "#ffeeee"
                          : "#eeffee",
                      color:
                        user.balance === 0 || user.balance == null
                          ? "#cc0000"
                          : "#007700",
                    }}
                  />
                </TableCell>
                <TableCell>{user.comment}</TableCell>

                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleOpenEditDrawer(user)}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    onClick={() => deleteStudent(user.id)}
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Drawer
        anchor="right"
        open={sidebarOpen}
        onClose={handleCloseDrawer}
        sx={{
          "& .MuiDrawer-paper": {
            width: 400,
            padding: 3,
          },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            {editingStudentId ? "Edit Student" : "Add New Student"}
          </Typography>
          <IconButton onClick={handleCloseDrawer}>
            <Close />
          </IconButton>
        </Box>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Phone Number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: <Phone sx={{ mr: 1, color: "action.active" }} />,
            }}
          />
          <TextField
            fullWidth
            label="Full Name"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            margin="normal"
            required
            InputProps={{
              startAdornment: <Person sx={{ mr: 1, color: "action.active" }} />,
            }}
          />
          <TextField
            fullWidth
            label="Date of Birth"
            name="dateOfBirth"
            type="date"
            value={formData.dateOfBirth}
            onChange={handleChange}
            margin="normal"
            InputLabelProps={{ shrink: true }}
            InputProps={{
              startAdornment: <Cake sx={{ mr: 1, color: "action.active" }} />,
            }}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Gender</InputLabel>
            <Select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              label="Gender"
              required
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              <MenuItem value="MALE">Male</MenuItem>
              <MenuItem value="FEMALE">Female</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Comment"
            name="comment"
            value={formData.comment}
            onChange={handleChange}
            margin="normal"
          />
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 2 }}
          >
            {editingStudentId ? "Update Student" : "Create Student"}
          </Button>
        </form>
      </Drawer>
    </Box>
  );
};

export default Students;
