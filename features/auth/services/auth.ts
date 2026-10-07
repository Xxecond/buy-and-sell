import api from "../../../lib/api";
import {
  User,
  LoginResponse,
  ResendEmailResponse,
  CheckVerificationResponse,
  SignupResponse,
} from "../types";
import { AxiosError } from "axios";

// =========================
// LOGIN
// =========================

export const loginUser = async (email: string, password: string) => {
  try {
    const response = await api.post<LoginResponse>("/api/users/login", {
      email,
      password,
    });

    return response.data;
  } catch (error: unknown) {
    //PHONE_DEBUGGING
    alert(
      `touched: ${
        error instanceof AxiosError
          ? error.response?.status ||
            error.response?.data?.message ||
            "login Failed"
          : "unknown error"
      }`,
    );
    console.error("Login error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Login failed"
      );
    }

    throw "Login failed";
  }
};

// =========================
// SIGNUP
// =========================

export const signupUser = async (
  name: string,
  email: string,
  password: string,
) => {
  try {
    const response = await api.post<SignupResponse>("/api/users/signup", {
      name,
      email,
      password,
    });

    return response.data;
  } catch (error: unknown) {
    console.error("Signup error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Signup failed"
      );
    }

    throw "Signup failed";
  }
};

// =========================
// CHECK VERIFICATION STATUS
// =========================

export const checkVerification = async (CheckId: string) => {
  try {
    const response = await api.get<CheckVerificationResponse>(
      `/api/users/check-verification?checkId=${encodeURIComponent(CheckId)}`,
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Check verification error:", error);

    return {
      verified: false,
    } as CheckVerificationResponse;
  }
};

// =========================
// RESEND VERIFICATION EMAIL
// =========================

export const resendVerificationEmail = async (email: string) => {
  console.log("resendEmail_called");
  try {
    const response = await api.post<ResendEmailResponse>(
      "/api/users/resend-verification",
      { email },
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Resend verification error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Sorry. Please try again later."
      );
    }

    throw "Failed to resend verification email";
  }
};

// =========================
// LOGOUT
// =========================

export const logoutUser = async () => {
  try {
    await api.post("/api/users/logout", {});
  } catch (error: unknown) {
    console.error("Logout error:", error);
  }
};

// =========================
// GET CURRENT USER
// =========================

export const getCurrentUser = async () => {
  try {
    const response = await api.get<User>("/api/users/me");

    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response?.status === 401) {
      return null;
    }

    console.error("Get current user error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Sorry. Please try again later."
      );
    }

    throw "Failed to get current user";
  }
};

// =========================
// SUBMIT SELLER REQUEST
// =========================

export const submitSellerRequest = async (data: {
  businessName: string;
  businessType: string;
  description: string;
  phone: string;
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
        "Failed to submit request"
      );
    }

    throw "Failed to submit request";
  }
};

// =========================
// ADMIN: GET PLATFORM STATS
// =========================

export const getAdminStats = async () => {
  try {
    const response = await api.get("/api/admin/stats");

    return response.data;
  } catch (error: unknown) {
    console.error("Get admin stats error:", error);
    return null;
  }
};

// =========================
// ADMIN: GET ALL USERS
// =========================

export const getAdminUsers = async () => {
  try {
    const response = await api.get("/api/admin/users");

    return response.data;
  } catch (error: unknown) {
    console.error("Get admin users error:", error);
    return [];
  }
};

// =========================
// ADMIN: GET ALL SELLER REQUESTS
// =========================

export const getAdminSellerRequests = async () => {
  try {
    const response = await api.get("/api/admin/seller-requests");

    return response.data;
  } catch (error: unknown) {
    console.error("Get admin seller requests error:", error);
    return [];
  }
};

// =========================
// ADMIN: APPROVE SELLER REQUEST
// =========================

export const approveSellerRequest = async (requestId: string) => {
  try {
    const response = await api.patch(
      `/api/admin/seller-requests/${requestId}/approve`,
      {},
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Approve seller request error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to approve";
    }

    throw "Failed to approve";
  }
};

// =========================
// ADMIN: REJECT SELLER REQUEST
// =========================

export const rejectSellerRequest = async (requestId: string) => {
  try {
    const response = await api.patch(
      `/api/admin/seller-requests/${requestId}/reject`,
      {},
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Reject seller request error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed to reject";
    }

    throw "Failed to reject";
  }
};

// =========================
// ADMIN: SUSPEND / UNSUSPEND USER
// =========================

export const suspendUser = async (userId: string) => {
  try {
    const response = await api.patch(`/api/admin/users/${userId}/suspend`, {});

    return response.data;
  } catch (error: unknown) {
    console.error("Suspend user error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed";
    }

    throw "Failed";
  }
};

// =========================
// ADMIN: DELETE USER
// =========================

export const deleteUser = async (userId: string) => {
  try {
    const response = await api.delete(`/api/admin/users/${userId}`);

    return response.data;
  } catch (error: unknown) {
    console.error("Delete user error:", error);

    if (error instanceof AxiosError) {
      throw error.response?.data?.message || "Failed";
    }

    throw "Failed";
  }
};

// =========================
// GET SELLER REQUEST STATUS
// =========================

export const getSellerRequest = async () => {
  try {
    const response = await api.get("/api/seller-requests/me");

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
