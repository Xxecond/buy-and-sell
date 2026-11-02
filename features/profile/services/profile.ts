// ============================================================
// FILE: features/user/services/profile.ts
// ============================================================

import api from "@/lib/api";
import type {
  User,
  UserAddress,
  ProfileUpdatePayload,
  AddressPayload,
  AddressUpdatePayload,
} from "@/features/auth/types";

export type ProfileAddress = Omit<UserAddress, "country"> & {
  country?: string;
  postalCode?: string | null;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export const getProfile = async (): Promise<User> => {
  const response = await api.get<ApiResponse<User>>(
    "/api/users/profile",
  );

  return response.data.data;
};

export const updateProfile = async (
  payload: ProfileUpdatePayload,
): Promise<User> => {
  const response = await api.patch<ApiResponse<User>>(
    "/api/users/profile",
    payload,
  );

  return response.data.data;
};

export const uploadProfileAvatar = async (
  file: File,
): Promise<{ avatar: string }> => {
  const formData = new FormData();
  formData.append("avatar", file);

  const response = await api.post<
    ApiResponse<{ avatar: string }>
  >("/api/users/profile/avatar", formData);

  return response.data.data;
};

export const removeProfileAvatar = async (): Promise<void> => {
  await api.delete("/api/users/profile/avatar");
};

export const getProfileAddresses = async (): Promise<ProfileAddress[]> => {
  const response = await api.get<ApiResponse<ProfileAddress[]>>(
    "/api/users/profile/addresses",
  );

  return response.data.data;
};

export const createProfileAddress = async (
  payload: AddressPayload,
): Promise<ProfileAddress> => {
  const response = await api.post<ApiResponse<ProfileAddress>>(
    "/api/users/profile/addresses",
    payload,
  );

  return response.data.data;
};

export const updateProfileAddress = async ({
  addressId,
  payload,
}: {
  addressId: number;
  payload: AddressUpdatePayload;
}): Promise<ProfileAddress> => {
  const response = await api.patch<ApiResponse<ProfileAddress>>(
    `/api/users/profile/addresses/${addressId}`,
    payload,
  );

  return response.data.data;
};

export const setDefaultProfileAddress = async (
  addressId: number,
): Promise<ProfileAddress> => {
  const response = await api.patch<ApiResponse<ProfileAddress>>(
    `/api/users/profile/addresses/${addressId}/default`,
  );

  return response.data.data;
};

export const deleteProfileAddress = async (
  addressId: number,
): Promise<void> => {
  await api.delete(`/api/users/profile/addresses/${addressId}`);
};
