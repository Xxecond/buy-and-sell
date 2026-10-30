"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  updateProfile,
  uploadProfilePhoto,
  removeProfilePhoto,
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "@/features/profile/services/profile";

import {
  ProfileUpdatePayload,
  AddressPayload,
  AddressUpdatePayload,
  User,
} from "@/features/auth/types";

import { queryKeys } from "@/lib/react-query/queryKeys";

// =========================
// PROFILE CACHE
// =========================

function useUpdateProfileCache() {
  const queryClient = useQueryClient();

  return (user: User) => {
    queryClient.setQueryData(queryKeys.auth.currentUser, user);
  };
}

// =========================
// UPDATE PROFILE
// =========================

export function useUpdateProfile() {
  const updateCache = useUpdateProfileCache();

  return useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => updateProfile(payload),

    onSuccess: (user) => {
      updateCache(user);
    },
  });
}

// =========================
// UPLOAD PROFILE PHOTO
// =========================

export function useUploadProfilePhoto() {
  const updateCache = useUpdateProfileCache();

  return useMutation({
    mutationFn: (file: File) => uploadProfilePhoto(file),

    onSuccess: (user) => {
      updateCache(user);
    },
  });
}

// =========================
// REMOVE PROFILE PHOTO
// =========================

export function useRemoveProfilePhoto() {
  const updateCache = useUpdateProfileCache();

  return useMutation({
    mutationFn: () => removeProfilePhoto(),

    onSuccess: (user) => {
      updateCache(user);
    },
  });
}

// =========================
// GET ADDRESSES
// =========================

export function useAddresses() {
  return useQuery({
    queryKey: queryKeys.profile.addresses,
    queryFn: getAddresses,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}

// =========================
// CREATE ADDRESS
// =========================

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddressPayload) => createAddress(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}

// =========================
// UPDATE ADDRESS
// =========================

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      addressId,
      payload,
    }: {
      addressId: number;
      payload: AddressUpdatePayload;
    }) => updateAddress(addressId, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}

// =========================
// DELETE ADDRESS
// =========================

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: number) => deleteAddress(addressId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}

// =========================
// SET DEFAULT ADDRESS
// =========================

export function useSetDefaultAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (addressId: number) => setDefaultAddress(addressId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}
