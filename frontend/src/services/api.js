import axios from "axios";

const API_BASE = "http://localhost:5000/api";

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("autoshield_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  sendOtp: (payload) => api.post("/send-otp", payload),
  verifyOtp: (payload) => api.post("/verify-otp", payload),
  register: (payload) => api.post("/register", payload),
  login: (payload) => api.post("/login", payload),
};

export const userApi = {
  profile: () => api.get("/profile"),
  updateProfile: (payload) => api.put("/profile", payload),
};

export const policyApi = {
  createPolicy: (payload) => api.post("/create-policy", payload),
  getPolicy: () => api.get("/policy"),
};

export const claimApi = {
  triggerClaim: () => api.post("/trigger-claim"),
  getClaims: () => api.get("/claims"),
};

export const triggerApi = {
  checkDisruption: () => api.get("/check-disruption"),
  getDashboard: () => api.get("/dashboard"),
};

export default api;
