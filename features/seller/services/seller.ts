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
  address: String;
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
    const response = await api.get("/api/sellers/me");

    return response.data;
  } catch (error: unknown) {
    // No seller request is an expected situation.
    if (error instanceof AxiosError && error.response?.status === 404) {
      return null;
    }

    console.error("Get seller request error:", error);

    return null;
  }
};

// =========================
// ADMIN: GET ALL REQUESTS
// =========================

export const getSellerRequests = async (
  status?: SellerRequestStatus,
): Promise<SellerRequest[]> => {
  try {
    const response = await api.get("/api/sellers/requests", {
      params: status ? { status } : undefined,
    });

    return response.data;
  } catch (error: unknown) {
    console.error("Get seller requests error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to get seller requests";
    }

    throw "Failed to get seller requests";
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
    const response = await api.patch(`/api/sellers/requests/${requestId}`, {
      status,
    });

    return response.data;
  } catch (error: unknown) {
    console.error("Update seller request error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to update seller request";
    }

    throw "Failed to update seller request";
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
