import api from "../../../lib/api";
import {
  User,
  LoginResponse,
  ResendEmailResponse,
  CheckVerificationResponse,
  SignupResponse,
  PasswordResetTokenResponse,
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
    console.error("Login error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Login failed, Please try again later."
      );
    }

    throw "Login failed, Please try again later.";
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

export const checkVerification = async (checkId: string) => {
  try {
    const response = await api.get<CheckVerificationResponse>(
      `/api/users/check-verification?checkId=${encodeURIComponent(checkId)}`,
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
// FORGOT PASSWORD
// =========================

export const forgotPassword = async (email: string) => {
  try {
    const response = await api.post<{ success: boolean; message: string }>(
      "/api/users/forgot-password",
      { email },
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Forgot password error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to process your request. Please try again."
      );
    }

    throw "Unable to process your request. Please try again.";
  }
};

export const maskEmail = (email: string) => {
  const [username, domain] = email.split("@");

  if (!username || !domain) return email;

  if (username.length <= 3) return email;

  const masked = `${username.slice(0, 2)}${"*".repeat(
    username.length - 3,
  )}${username.slice(-1)}`;

  return `${masked}@${domain}`;
};

// =========================
// VERIFY PASSWORD RESET TOKEN
// =========================

export const verifyPasswordResetToken = async (token: string) => {
  try {
    const response = await api.post<PasswordResetTokenResponse>(
      "/api/users/verify-reset-token",
      { token },
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Verify password reset token error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "This password reset link is invalid or expired."
      );
    }

    throw "This password reset link is invalid or expired.";
  }
};

// =========================
// RESET PASSWORD
// =========================

export const resetPassword = async (token: string, newPassword: string) => {
  try {
    const response = await api.post<{ message: string }>(
      "/api/users/reset-password",
      {
        token,
        newPassword,
      },
    );

    return response.data;
  } catch (error: unknown) {
    console.error("Reset password error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to reset password. Please try again."
      );
    }

    throw "Unable to reset password. Please try again.";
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
// ADMIN: GET ALL USERS
// =========================

export const getAdminUsers = async () => {
  try {
    const response = await api.get<User[]>("/api/users/");

    return response.data;
  } catch (error: unknown) {
    console.error("Get admin users error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to load users"
      );
    }

    throw "Failed to load users";
  }
};

// =========================
// ADMIN: PROMOTE USER
// =========================

export const promoteUser = async (userId: string) => {
  try {
    const response = await api.put(`/api/users/promote/${userId}`);

    return response.data;
  } catch (error: unknown) {
    console.error("Promote user error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to promote user"
      );
    }

    throw "Failed to promote user";
  }
};

// =========================
// ADMIN: DEMOTE USER
// =========================

export const demoteUser = async (userId: number) => {
  try {
    const response = await api.put(`/api/users/demote/${userId}`);

    return response.data;
  } catch (error: unknown) {
    console.error("Demote user error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to demote user"
      );
    }

    throw "Failed to demote user";
  }
};

// =========================
// ADMIN: DELETE USER
// =========================

export const deleteUser = async (userId: number) => {
  try {
    const response = await api.delete(`/api/users/delete/${userId}`);

    return response.data;
  } catch (error: unknown) {
    console.error("Delete user error:", error);

    if (error instanceof AxiosError) {
      throw (
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to delete user"
      );
    }

    throw "Failed to delete user";
  }
};
