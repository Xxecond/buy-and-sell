import api from "@/lib/api";
import { AxiosError } from "axios";

export type SellerRequestStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface SellerRequest {
  id: number;
  userId: number;
  businessName: string;
  businessType: string;
  description: string;
  phone: string;
  address: string;
  status: SellerRequestStatus;
  createdAt: string;
  updatedAt?: string;

  user?: {
    id: number;
    name: string;
    email: string;
  };
}

// =========================
// SELLER: SUBMIT REQUEST
// =========================

export const submitSellerRequest = async (data: {
  businessName: string;
  businessType: string;
  description: string;
  phone: string;
  address: string;
}) => {
  try {
    const response = await api.post("/api/sellers/request", data);

    return response.data;
  } catch (error: unknown) {
    console.error("Submit seller request error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to submit seller request"
      );
    }

    throw "Failed to submit seller request";
  }
};

// =========================
// SELLER: GET MY REQUEST
// =========================
export const getSellerRequest = async (): Promise<SellerRequest | null> => {
  try {
    const { data } = await api.get("/api/sellers/me");
    return data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response?.status === 404) {
      return null;
    }

    if (error instanceof AxiosError) {
      throw new Error(
        error.response?.data?.message || "Failed to load seller request",
      );
    }

    throw new Error("Failed to load seller request");
  }
};

// =========================
// ADMIN: APPROVE REQUEST
// =========================

export const approveSellerRequest = async (requestId: number) => {
  return updateSellerRequest(requestId, "APPROVED");
};

// =========================
// ADMIN: REJECT REQUEST
// =========================

export const rejectSellerRequest = async (requestId: number) => {
  return updateSellerRequest(requestId, "REJECTED");
};

export type SellerSettingsStatus = "ACTIVE" | "INACTIVE" | "PAUSED";

export interface SellerSettings {
  storeName: string;
  storeDescription: string;
  supportPhone: string;
  supportEmail: string;
  businessAddress: string;
  payoutMethod: string;
  payoutAccount: string;
  autoAcceptOrders: boolean;
  autoReplyMessages: boolean;
  showStoreAddress: boolean;
  allowCashOnDelivery: boolean;
  lowStockAlert: number;
  notificationEmail: boolean;
  notificationSms: boolean;
  status: SellerSettingsStatus;
}

export const getSellerSettings = async (): Promise<SellerSettings> => {
  try {
    const response = await api.get("/api/sellers/settings");

    return response.data?.settings ?? response.data;
  } catch (error: unknown) {
    console.error("Get seller settings error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to load seller settings";
    }

    throw new Error("Failed to load seller settings");
  }
};

export const saveSellerSettings = async (
  settings: Partial<SellerSettings>,
): Promise<SellerSettings> => {
  try {
    const response = await api.put("/api/sellers/settings", settings);

    return (
      response.data?.settings ?? response.data ?? (settings as SellerSettings)
    );
  } catch (error: unknown) {
    console.error("Save seller settings error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to save seller settings";
    }

    throw new Error("Failed to save seller settings");
  }
};

// =========================
// ADMIN: GET ALL REQUESTS
// =========================

export const getSellerRequests = async (
  status?: SellerRequestStatus,
): Promise<SellerRequest[]> => {
  try {
    const { data } = await api.get("/api/sellers/requests", {
      params: status ? { status } : undefined,
    });

    return data;
  } catch (error: unknown) {
    console.error("Get seller requests error:", error);

    if (error instanceof AxiosError) {
      throw new Error(
        error.response?.data?.message || "Failed to get seller requests",
      );
    }

    throw new Error("Failed to get seller requests");
  }
};

// =========================
// ADMIN: UPDATE REQUEST
// =========================

export const updateSellerRequest = async (
  requestId: number,
  status: "APPROVED" | "REJECTED",
) => {
  try {
    const { data } = await api.patch(`/api/sellers/requests/${requestId}`, {
      status,
    });

    return data;
  } catch (error: unknown) {
    console.error("Update seller request error:", error);

    if (error instanceof AxiosError) {
      throw new Error(
        error.response?.data?.message || "Failed to update seller request",
      );
    }

    throw new Error("Failed to update seller request");
  }
};
