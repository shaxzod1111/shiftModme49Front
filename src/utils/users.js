import axiosInstance from "../utils/axiosInstance";

axiosInstance.get("/users").then((res) => {
  console.log(res.data);
});
