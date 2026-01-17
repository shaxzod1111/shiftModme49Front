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

const Teachers = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [users, setUsers] = useState([]);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const initialFormData = {
    phone: "+998",
    fullName: "",
    dateOfBirth: "",
    gender: "",
    email: "",
    age: null,
    balance: 0,
    comment: "",
    password: "defaultPassword123",
  };
  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    fetchUsers();
  }, []);

  function fetchUsers() {
    api
      .get("/users", { params: { role: "ROLE_MENTOR" } })
      .then((res) => {
        setUsers(res.data);
      })
      .catch((err) => console.error("Error fetching users:", err));
  }

  function deleteTeacher(id) {
    api
      .delete(`/users/${id}`)
      .then(() => {
        fetchUsers();
      })
      .catch((err) => console.error("Error deleting teacher:", err));
  }

  const filteredUsers = users.filter(
    (user) =>
      user.fullName.toLowerCase().includes(searchText.toLowerCase()) ||
      user.phone.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleOpenAddDrawer = () => {
    setEditingTeacherId(null);
    setFormData(initialFormData);
    setSidebarOpen(true);
  };

  const handleOpenEditDrawer = (teacher) => {
    setEditingTeacherId(teacher.id);
    setFormData({
      phone: teacher.phone || "",
      fullName: teacher.fullName || "",
      dateOfBirth: teacher.dateOfBirth ? teacher.dateOfBirth.split("T")[0] : "",
      gender: teacher.gender || "",
      email: teacher.email || "",
      age: teacher.age || null,
      balance: teacher.balance || 0,
      comment: teacher.comment || "",
      groupId: teacher.groupId || null,
    });
    setSidebarOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const teacherData = { ...formData };

    if (editingTeacherId) {
      api
        .put(`/users/${editingTeacherId}`, teacherData)
        .then(() => {
          fetchUsers();
          setSidebarOpen(false);
          setEditingTeacherId(null);
          setFormData(initialFormData);
        })
        .catch((err) =>
          console.error(
            "Error updating teacher:",
            err.response ? err.response.data : err
          )
        );
    } else {
      api
        .post("/users", teacherData, { params: { role: "ROLE_MENTOR" } })
        .then((res) => {
          fetchUsers();
          setSidebarOpen(false);
        })
        .catch((err) =>
          console.error(
            "Error creating teacher:",
            err.response ? err.response.data : err
          )
        );
    }
  };

  const handleCloseDrawer = () => {
    setSidebarOpen(false);
    setEditingTeacherId(null);
    setFormData(initialFormData);
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold" }}>
          Teachers
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenAddDrawer}
        >
          Add Teacher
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
              <TableCell sx={{ fontWeight: "bold" }}>Groups</TableCell>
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
                      {user.fullName ? user.fullName.charAt(0) : "T"}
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

                <TableCell>
                  <IconButton
                    color="primary"
                    onClick={() => handleOpenEditDrawer(user)}
                  >
                    <Edit />
                  </IconButton>
                  <IconButton
                    onClick={() => deleteTeacher(user.id)}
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
            {editingTeacherId ? "Edit Teacher" : "Add New Teacher"}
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
            // type="number"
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
          <Box
            sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 2 }}
          >
            <Button variant="outlined" onClick={handleCloseDrawer}>
              Cancel
            </Button>
            <Button type="submit" variant="contained">
              {editingTeacherId ? "Save Changes" : "Add Teacher"}
            </Button>
          </Box>
        </form>
      </Drawer>
    </Box>
  );
};

export default Teachers;
