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

export interface AdminPayment {
  id: number;
  orderId: number;
  buyer: string;
  seller: string;
  method: string;
  amount: number;
  status: "PAID" | "PENDING" | "REFUNDED" | "FAILED";
  createdAt: string;
  reference: string;
}

export interface AdminReportSummary {
  totalRevenue: number;
  netRevenue: number;
  grossSales: number;
  refundRate: number;
  avgOrderValue: number;
  conversionRate: number;
}

export interface DailyReportPoint {
  label: string;
  revenue: number;
  orders: number;
}

export interface CategoryReportPoint {
  name: string;
  value: number;
}

export interface AdminReportData {
  summary: AdminReportSummary;
  dailyRevenue: DailyReportPoint[];
  categoryBreakdown: CategoryReportPoint[];
  topSellers: Array<{
    name: string;
    revenue: number;
    orders: number;
  }>;
}

export interface AdminSettings {
  marketplaceName: string;
  supportEmail: string;
  supportPhone: string;
  sellerApprovalRequired: boolean;
  autoHoldPayouts: boolean;
  lowStockThreshold: number;
  currency: string;
  payoutSchedule: string;
  taxEnabled: boolean;
  maintenanceMode: boolean;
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

export const getAdminPayments = async (): Promise<AdminPayment[]> => {
  try {
    const response = await api.get("/api/admin/payments");
    const data = response.data;

    return Array.isArray(data) ? data : (data?.payments ?? []);
  } catch (error: unknown) {
    console.error("Get admin payments error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to load admin payments";
    }

    throw new Error("Failed to load admin payments");
  }
};

export const getAdminReports = async (): Promise<AdminReportData> => {
  try {
    const response = await api.get("/api/admin/reports");
    return response.data?.report ?? response.data;
  } catch (error: unknown) {
    console.error("Get admin reports error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to load admin reports";
    }

    throw new Error("Failed to load admin reports");
  }
};

export const getAdminSettings = async (): Promise<AdminSettings> => {
  try {
    const response = await api.get("/api/admin/settings");
    return response.data?.settings ?? response.data;
  } catch (error: unknown) {
    console.error("Get admin settings error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to load admin settings";
    }

    throw new Error("Failed to load admin settings");
  }
};

export const saveAdminSettings = async (
  settings: Partial<AdminSettings>,
): Promise<AdminSettings> => {
  try {
    const response = await api.put("/api/admin/settings", settings);
    return response.data?.settings ?? response.data ?? (settings as AdminSettings);
  } catch (error: unknown) {
    console.error("Save admin settings error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to save admin settings";
    }

    throw new Error("Failed to save admin settings");
  }
};