import api from "@/lib/api";
import { isAxiosError } from "axios";

// Types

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
  topSellers: {
    name: string;
    revenue: number;
    orders: number;
  }[];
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

// Error handling

const handleAdminError = (error: unknown, fallback: string): never => {
  console.error(fallback, error);

  if (isAxiosError(error)) {
    throw new Error(error.response?.data?.message || fallback);
  }

  if (error instanceof Error) {
    throw error;
  }

  throw new Error(fallback);
};

// Networking

export const getAdminStats = async (): Promise<AdminStats> => {
  try {
    const { data } = await api.get("/api/admin/stats");

    return data?.stats ?? data;
  } catch (error) {
    return handleAdminError(error, "Failed to load admin statistics.");
  }
};

export const getAdminOrders = async () => {
  try {
    const { data } = await api.get("/api/admin/orders");

    return Array.isArray(data) ? data : (data?.orders ?? []);
  } catch (error) {
    return handleAdminError(error, "Failed to load admin orders.");
  }
};

export const getAdminPayments = async (): Promise<AdminPayment[]> => {
  try {
    const { data } = await api.get("/api/admin/payments");

    return Array.isArray(data) ? data : (data?.payments ?? []);
  } catch (error) {
    return handleAdminError(error, "Failed to load admin payments.");
  }
};

export const getAdminReports = async (): Promise<AdminReportData> => {
  try {
    const { data } = await api.get("/api/admin/reports");

    return data?.report ?? data;
  } catch (error) {
    return handleAdminError(error, "Failed to load admin reports.");
  }
};

// Settings

export const getAdminSettings = async (): Promise<AdminSettings> => {
  try {
    const { data } = await api.get("/api/admin/settings");

    return data?.settings ?? data;
  } catch (error) {
    return handleAdminError(error, "Failed to load admin settings.");
  }
};

export const saveAdminSettings = async (
  settings: Partial<AdminSettings>,
): Promise<AdminSettings> => {
  try {
    const { data } = await api.put("/api/admin/settings", settings);

    return data?.settings ?? data;
  } catch (error) {
    return handleAdminError(error, "Failed to save admin settings.");
  }
};
