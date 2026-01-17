import axios from "axios";

const token = localStorage.getItem("accessToken");

const api = axios.create({
  baseURL: "http://localhost:8083/api",
  headers: {
    Authorization: token ? `Bearer ${token}` : "",
  },
});

export default api;
