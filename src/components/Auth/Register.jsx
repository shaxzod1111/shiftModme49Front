import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Divider,
  InputAdornment,
  Typography,
  Stack,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import img1 from "../../img/img1.jpg";

const Register = () => {
  const [fullName, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const validatePhone = (value) => /^[0-9]{9}$/.test(value);
  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName || !email || !phone || !password)
      return alert("Iltimos, barcha maydonlarni to‘ldiring.");
    if (!validateEmail(email)) return alert("Email noto‘g‘ri.");
    if (!validatePhone(phone))
      return alert("Telefon raqami faqat 9 ta raqamdan iborat bo‘lishi kerak.");

    axios
      .post("http://localhost:8083/api/auth/register", {
        fullName,
        email,
        phone: "+998" + phone,
        password,
      })
      .then((res) => {
        localStorage.setItem("registeredUser", JSON.stringify(res.data));
        navigate("/api/auth/login");
      });
  };

  return (
    <Box
      height="100vh"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      bgcolor="rgb(250, 230, 211)"
    >
      <Card sx={{ width: 500, borderRadius: 4, boxShadow: 4 }}>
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
                Register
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
                label="Full Name"
                fullWidth
                variant="outlined"
                value={fullName}
                onChange={(e) => setFullname(e.target.value)}
                sx={{ mb: 2 }}
              />
              <TextField
                label="Email"
                type="email"
                fullWidth
                variant="outlined"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                sx={{ mb: 2 }}
              />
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
                type="password"
                fullWidth
                variant="outlined"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{ mb: 2 }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ bgcolor: "orange", fontWeight: "bold", borderRadius: 5 }}
              >
                REGISTER
              </Button>
            </form>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Register;
