import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import img1 from "../../img/img1.jpg";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    axios
      .post("http://localhost:8083/api/auth/login", {
        phone: "+998" + phone,
        password,
      })
      .then((res) => {
        navigate("/");
        localStorage.setItem("accessToken", res.data.access_token);
        localStorage.setItem("refreshToken", res.data.refresh_token);
        localStorage.setItem("user", JSON.stringify(res.data.user));
      })
      .catch((err) => {
        alert("Login xato: " + err.response?.data?.message || "Server xatosi");
      });
  };

  return (
    <Box
      height="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      flexDirection="column"
      sx={{ backgroundColor: "#D2C1AF" }}
    >
      <Box
        component="img"
        src="https://shift.modme.uz/assets/img/bg.jpg"
        sx={{
          width: 700,
          height: 140,
          objectFit: "cover",
          borderRadius: 2,
          mb: 3,
        }}
      />
      <Card sx={{ p: 0, width: 700, borderRadius: 3, boxShadow: 5 }}>
        <CardContent sx={{ display: "flex" }}>
          <Box
            width={150}
            display="flex"
            alignItems="center"
            justifyContent="center"
          >
            <img src={img1} alt="Logo" style={{ width: 110, height: 110 }} />
          </Box>
          <Box flex={1}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              <Typography variant="h5" fontWeight={600}>
                Login
              </Typography>
              <Stack direction="row" spacing={1}>
                <Typography sx={{ cursor: "pointer" }}>UZ</Typography>
                <Divider orientation="vertical" flexItem />
                <Typography sx={{ cursor: "pointer" }}>RU</Typography>
                <Divider orientation="vertical" flexItem />
                <Typography sx={{ cursor: "pointer" }}>EN</Typography>
                <Divider orientation="vertical" flexItem />
                <Typography sx={{ cursor: "pointer" }}>ID</Typography>
              </Stack>
            </Stack>
            <form onSubmit={handleSubmit}>
              <TextField
                label="Phone"
                fullWidth
                variant="outlined"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d{0,9}$/.test(val)) setPhone(val);
                }}
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      +998
                      <Divider
                        orientation="vertical"
                        flexItem
                        sx={{ mx: 1, bgcolor: "gray" }}
                      />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Password"
                type={showPassword ? "text" : "password"}
                fullWidth
                variant="outlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{ mb: 2 }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  py: 1.5,
                  fontWeight: "bold",
                  borderRadius: "30px",
                  bgcolor: "#F7941D",
                }}
              >
                LOGIN
              </Button>
            </form>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
