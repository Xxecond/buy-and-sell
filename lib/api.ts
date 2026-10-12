import axios from "axios";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

const api = axios.create({
  // Use the NEXT_PUBLIC_API_URL when explicitly set, otherwise use relative URLs
  baseURL: API_URL,

  headers: {
    "Content-Type": "application/json",
  },

  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

export default api;
