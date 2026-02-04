import axios from "axios";

const api = axios.create({
  baseURL: "https://sanmantec-backend-production.up.railway.app",
});

export default api;
