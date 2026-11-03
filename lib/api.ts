import axios from "axios";

const SERVER_API_URL = process.env.NEXT_PUBLIC_API_URL || "";

export const API_URL =
  typeof window !== "undefined"
    ? ""
    : SERVER_API_URL.replace(/\/api\/?$/, "");

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }

  return config;
});

export default api;