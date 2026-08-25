import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true, // sends/receives the httpOnly JWT cookie
});

export default api;
