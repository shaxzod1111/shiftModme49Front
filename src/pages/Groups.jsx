import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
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
  IconButton,
  Tooltip,
} from "@mui/material";
import { Add, Edit, Delete, Close, Search } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import api from "../services/api";

const Group = () => {
  const [openSidebar, setOpenSidebar] = useState(false);
  const [groups, setGroups] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [days, setDays] = useState([]);
  const [courses, setCourses] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    courseId: "",
    teacherId: "",
    days: [], // Endi bu array bo'ladi
    startDate: dayjs().format("YYYY-MM-DD"),
    endDate: dayjs().add(6, "month").format("YYYY-MM-DD"),
    roomId: "",
    tags: [],
    lessonIds: [],
    studentIds: [],
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetchGroups();
    fetchTeachers();
    fetchCourses();
    fetchRooms();
    fetchDays();
  }, []);

  const fetchGroups = () => {
    api
      .get("/groups")
      .then((res) => {
        setGroups(res.data);
      })
      .catch((error) => console.error("Error fetching groups:", error));
  };

  const fetchTeachers = () => {
    api
      .get("/users", { params: { role: "ROLE_MENTOR" } })
      .then((res) => {
        setTeachers(res.data);
      })
      .catch((error) => console.error("Error fetching teachers:", error));
  };

  const fetchCourses = () => {
    api
      .get("/courses")
      .then((res) => {
        setCourses(res.data);
      })
      .catch((error) => console.error("Error fetching courses:", error));
  };

  const fetchRooms = () => {
    api
      .get("/rooms")
      .then((res) => {
        setRooms(res.data);
      })
      .catch((error) => console.error("Error fetching rooms:", error));
  };

  const fetchDays = () => {
    api
      .get("/days")
      .then((res) => {
        setDays(res.data);
      })
      .catch((error) => console.error("Error fetching days:", error));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleMultipleSelectChange = (event) => {
    const {
      target: { name, value },
    } = event;
    setFormData({
      ...formData,
      [name]: typeof value === "string" ? value.split(",") : value,
    });
  };

  const resetFormData = () => {
    setFormData({
      name: "",
      courseId: "",
      teacherId: "",
      days: [],
      startDate: dayjs().format("YYYY-MM-DD"),
      endDate: dayjs().add(6, "month").format("YYYY-MM-DD"),
      roomId: "",
      tags: [],
      lessonIds: [],
      studentIds: [],
    });
    setEditingGroupId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      tags: Array.isArray(formData.tags)
        ? formData.tags.join(",")
        : formData.tags,
      days: Array.isArray(formData.days)
        ? formData.days.join(",")
        : formData.days,
    };

    if (editingGroupId) {
      api
        .put(`/groups/${editingGroupId}`, payload)
        .then(() => {
          fetchGroups();
          setOpenSidebar(false);
          resetFormData();
        })
        .catch((error) =>
          console.error("Error updating group:", error.response?.data || error)
        );
    } else {
      api
        .post("/groups", payload)
        .then(() => {
          fetchGroups();
          setOpenSidebar(false);
          resetFormData();
        })
        .catch((error) =>
          console.error("Error creating group:", error.response?.data || error)
        );
    }
  };

  const handleEditClick = (e, group) => {
    e.stopPropagation();
    setEditingGroupId(group.id);
    setFormData({
      name: group.name || "",
      courseId: group.courseId || "",
      teacherId: group.teacherId || "",
      days: group.days ? group.days.split(",") : [], // Editingda stringdan arrayga
      startDate: group.startDate
        ? dayjs(group.startDate).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD"),
      endDate: group.endDate
        ? dayjs(group.endDate).format("YYYY-MM-DD")
        : dayjs().add(6, "month").format("YYYY-MM-DD"),
      roomId: group.roomId || "",
      tags: group.tags ? group.tags.split(",") : [],
      lessonIds: group.lessonIds || [],
      studentIds: group.studentIds || [],
    });
    setOpenSidebar(true);
  };

  const handleDeleteClick = (e, id) => {
    e.stopPropagation();
    api
      .delete(`/groups/${id}`)
      .then(() => {
        fetchGroups();
      })
      .catch((error) => {
        console.error("Error deleting group:", error.response?.data || error);
        alert(
          `Guruhni o'chirishda xatolik yuz berdi: ${
            error.response?.data?.message || error.message || "Noma'lum xato"
          }`
        );
      });
  };

  const handleRowClick = (group) => {
    navigate(`/groups/${group.id}`);
  };

  const tagsOptions = [
    ...new Set(groups.flatMap((g) => (g.tags ? g.tags.split(",") : []))),
  ];

  const filteredGroups = groups.filter(
    (group) =>
      (group.name &&
        group.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (group.courseName &&
        group.courseName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (group.teacherName &&
        group.teacherName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (group.days &&
        typeof group.days === "string" && // Qidiruv uchun stringligini tekshirish
        group.days.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (group.roomName &&
        group.roomName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          Groups
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => {
            resetFormData();
            setOpenSidebar(true);
          }}
          sx={{ borderRadius: 2 }}
        >
          Add Group
        </Button>
      </Box>

      <Paper sx={{ mb: 3, p: 1, display: "flex", alignItems: "center" }}>
        <Search sx={{ mr: 1, color: "text.secondary" }} />
        <TextField
          fullWidth
          variant="standard"
          placeholder="Search groups..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            disableUnderline: true,
          }}
        />
      </Paper>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
              <TableCell sx={{ fontWeight: 600 }}>Id</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Group</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Course</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Teacher</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Days</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Training Dates</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Duration</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Room</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Tags</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Students</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredGroups.map((group, index) => (
              <TableRow
                key={group.id}
                hover
                onClick={() => handleRowClick(group)}
                sx={{
                  cursor: "pointer",
                  "&:last-child td": { borderBottom: 0 },
                }}
              >
                <TableCell>
                  {index + 1}
                  {group.grant && (
                    <Chip
                      label={group.grant}
                      size="small"
                      color="success"
                      sx={{ ml: 1 }}
                    />
                  )}
                </TableCell>
                <TableCell>{group.name}</TableCell>
                <TableCell>{group.courseName}</TableCell>
                <TableCell>{group.teacherName}</TableCell>
                <TableCell>
                  {typeof group.days === "string"
                    ? group.days
                    : Array.isArray(group.days)
                    ? group.days.join(", ")
                    : "-"}
                </TableCell>
                <TableCell>
                  {group.startDate && group.endDate
                    ? `${new Date(
                        group.startDate
                      ).toLocaleDateString()} - ${new Date(
                        group.endDate
                      ).toLocaleDateString()}`
                    : "-"}
                </TableCell>
                <TableCell>
                  {group.startDate && group.endDate
                    ? `${Math.round(
                        (new Date(group.endDate).getTime() -
                          new Date(group.startDate).getTime()) /
                          (1000 * 60 * 60 * 24 * 30)
                      )} months`
                    : "-"}
                </TableCell>
                <TableCell>{group.roomName || "-"}</TableCell>
                <TableCell>
                  {group.tags
                    ? typeof group.tags === "string"
                      ? group.tags
                          .split(",")
                          .map((tag) => (
                            <Chip
                              key={tag}
                              label={tag.trim()}
                              size="small"
                              sx={{ mr: 0.5, mb: 0.5 }}
                            />
                          ))
                      : Array.isArray(group.tags)
                      ? group.tags.map((tag) => (
                          <Chip
                            key={tag}
                            label={tag}
                            size="small"
                            sx={{ mr: 0.5, mb: 0.5 }}
                          />
                        ))
                      : "none"
                    : "none"}
                </TableCell>
                <TableCell>
                  {group.studentCount != null ? (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {group.studentCount} Students
                    </Typography>
                  ) : (
                    "0 Students"
                  )}
                </TableCell>
                <TableCell>
                  <Tooltip title="Edit">
                    <IconButton onClick={(e) => handleEditClick(e, group)}>
                      <Edit fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <IconButton onClick={(e) => handleDeleteClick(e, group.id)}>
                      <Delete fontSize="small" color="error" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Drawer
        anchor="right"
        open={openSidebar}
        onClose={() => {
          setOpenSidebar(false);
          resetFormData();
        }}
        sx={{
          "& .MuiDrawer-paper": {
            width: { xs: "100%", sm: 400 },
            p: 3,
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 3,
          }}
        >
          <Typography variant="h6">
            {editingGroupId ? "Edit Group" : "Add New Group"}
          </Typography>
          <IconButton
            onClick={() => {
              setOpenSidebar(false);
              resetFormData();
            }}
          >
            <Close />
          </IconButton>
        </Box>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Group Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            margin="normal"
            required
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth margin="normal" required sx={{ mb: 2 }}>
            <InputLabel>Course</InputLabel>
            <Select
              name="courseId"
              value={formData.courseId}
              onChange={handleChange}
              label="Course"
            >
              {courses.map((course) => (
                <MenuItem key={course.id} value={course.id}>
                  {course.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="normal" required sx={{ mb: 2 }}>
            <InputLabel>Teacher</InputLabel>
            <Select
              name="teacherId"
              value={formData.teacherId}
              onChange={handleChange}
              label="Teacher"
            >
              {teachers.map((teacher) => (
                <MenuItem key={teacher.id} value={teacher.id}>
                  {teacher.fullName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="normal" required sx={{ mb: 2 }}>
            <InputLabel>Days</InputLabel>
            <Select
              multiple // Ko'p tanlash uchun
              name="days"
              value={formData.days}
              onChange={handleMultipleSelectChange} // Yangi handler
              label="Days"
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip key={value} label={value} size="small" />
                  ))}
                </Box>
              )}
            >
              {days.map((day) => (
                <MenuItem key={day.id} value={day.name}>
                  {day.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Start Date"
            name="startDate"
            type="date"
            value={formData.startDate}
            onChange={handleChange}
            margin="normal"
            required
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="End Date"
            name="endDate"
            type="date"
            value={formData.endDate}
            onChange={handleChange}
            margin="normal"
            required
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />

          <FormControl fullWidth margin="normal" sx={{ mb: 2 }}>
            <InputLabel>Room</InputLabel>
            <Select
              name="roomId"
              value={formData.roomId}
              onChange={handleChange}
              label="Room"
            >
              {rooms.map((room) => (
                <MenuItem key={room.id} value={room.id}>
                  {room.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth margin="normal" sx={{ mb: 3 }}>
            <InputLabel>Tags</InputLabel>
            <Select
              multiple
              name="tags"
              value={formData.tags}
              onChange={handleMultipleSelectChange} // Bir xil handler ishlatildi
              label="Tags"
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip key={value} label={value} size="small" />
                  ))}
                </Box>
              )}
            >
              {tagsOptions.map((tag) => (
                <MenuItem key={tag} value={tag}>
                  {tag}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{ borderRadius: 2 }}
          >
            {editingGroupId ? "Update Group" : "Save Group"}
          </Button>
        </form>
      </Drawer>
    </Box>
  );
};

export default Group;
