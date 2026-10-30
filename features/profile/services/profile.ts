import api from "@/lib/api";
import {
  User,
  UserAddress,
  ProfileUpdatePayload,
  AddressPayload,
  AddressUpdatePayload,
} from "@/features/auth/types";
import { AxiosError } from "axios";

const handleApiError = (error: unknown, fallback: string): never => {
  if (error instanceof AxiosError) {
    throw (
      error.response?.data?.message || error.response?.data?.error || fallback
    );
  }

  if (typeof error === "string") {
    throw error;
  }

  throw fallback;
};

// =========================
// UPDATE PROFILE
// =========================

export const updateProfile = async (
  payload: ProfileUpdatePayload,
): Promise<User> => {
  try {
    const response = await api.patch("/api/users/me/profile", payload);

    return response.data.data?.user ?? response.data.user;
  } catch (error) {
    return handleApiError(error, "Failed to update profile.");
  }
};

// =========================
// UPLOAD PROFILE PHOTO
// =========================

export const uploadProfilePhoto = async (file: File): Promise<User> => {
  try {
    const formData = new FormData();
    formData.append("avatar", file);

    const response = await api.post("/api/users/me/avatar", formData);

    return response.data.data?.user ?? response.data.user;
  } catch (error) {
    return handleApiError(error, "Failed to upload profile photo.");
  }
};

// =========================
// REMOVE PROFILE PHOTO
// =========================

export const removeProfilePhoto = async (): Promise<User> => {
  try {
    const response = await api.delete("/api/users/me/avatar");

    return response.data.data?.user ?? response.data.user;
  } catch (error) {
    return handleApiError(error, "Failed to remove profile photo.");
  }
};

// =========================
// GET ADDRESSES
// =========================

export const getAddresses = async (): Promise<UserAddress[]> => {
  try {
    const response = await api.get("/api/users/me/addresses");

    return response.data.data?.addresses ?? response.data.addresses ?? [];
  } catch (error) {
    return handleApiError(error, "Failed to load addresses.");
  }
};

// =========================
// CREATE ADDRESS
// =========================

export const createAddress = async (
  payload: AddressPayload,
): Promise<UserAddress> => {
  try {
    const response = await api.post("/api/users/me/addresses", payload);

    return response.data.data?.address ?? response.data.address;
  } catch (error) {
    return handleApiError(error, "Failed to add address.");
  }
};

// =========================
// UPDATE ADDRESS
// =========================

export const updateAddress = async (
  addressId: number,
  payload: AddressUpdatePayload,
): Promise<UserAddress> => {
  try {
    const response = await api.put(
      `/api/users/me/addresses/${addressId}`,
      payload,
    );

    return response.data.data?.address ?? response.data.address;
  } catch (error) {
    return handleApiError(error, "Failed to update address.");
  }
};

// =========================
// DELETE ADDRESS
// =========================

export const deleteAddress = async (addressId: number) => {
  try {
    const response = await api.delete(`/api/users/me/addresses/${addressId}`);

    return response.data;
  } catch (error) {
    return handleApiError(error, "Failed to delete address.");
  }
};

// =========================
// SET DEFAULT ADDRESS
// =========================

export const setDefaultAddress = async (
  addressId: number,
): Promise<UserAddress> => {
  try {
    const response = await api.patch(
      `/api/users/me/addresses/${addressId}/default`,
    );

    return response.data.data?.address ?? response.data.address;
  } catch (error) {
    return handleApiError(error, "Failed to set default address.");
  }
};
