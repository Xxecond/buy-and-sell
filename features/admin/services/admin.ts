import api from "@/lib/api";
import { AxiosError } from "axios";

export interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingSellerRequests: number;
}

export const getAdminStats = async (): Promise<AdminStats> => {
  try {
    const response = await api.get("/api/admin/stats");

    return response.data?.stats ?? response.data;
  } catch (error: unknown) {
    console.error("Get admin stats error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to load admin statistics";
    }

    throw new Error("Failed to load admin statistics");
  }
};

export const getAdminOrders = async () => {
  try {
    const response = await api.get("/api/admin/orders");

    const data = response.data;
    return Array.isArray(data) ? data : (data?.orders ?? []);
  } catch (error: unknown) {
    console.error("Get admin orders error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to load admin orders";
    }

    throw new Error("Failed to load admin orders");
  }
};