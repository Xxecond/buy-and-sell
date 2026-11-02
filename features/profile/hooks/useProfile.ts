"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  updateProfile,
  uploadProfileAvatar,
  removeProfileAvatar,
  getProfileAddresses,
  createProfileAddress,
  updateProfileAddress,
  deleteProfileAddress,
  setDefaultProfileAddress,
} from "@/features/profile/services/profile";

import type {
  ProfileUpdatePayload,
  AddressPayload,
  AddressUpdatePayload,
  User,
} from "@/features/auth/types";

import { queryKeys } from "@/lib/react-query/queryKeys";

// ============================================================
// PROFILE CACHE
// ============================================================

function useUpdateProfileCache() {
  const queryClient = useQueryClient();

  return (user: User) => {
    queryClient.setQueryData<User>(queryKeys.auth.currentUser, user);
  };
}

// ============================================================
// UPDATE PROFILE
// ============================================================

export function useUpdateProfile() {
  const updateCache = useUpdateProfileCache();

  return useMutation<User, Error, ProfileUpdatePayload>({
    mutationFn: updateProfile,

    onSuccess: (user) => {
      updateCache(user);
    },
  });
}

// ============================================================
// UPLOAD PROFILE PHOTO
// ============================================================

export function useUploadProfilePhoto() {
  return useMutation({
    mutationFn: uploadProfileAvatar,
  });
}

// ============================================================
// REMOVE PROFILE PHOTO
// ============================================================

export function useRemoveProfilePhoto() {
  return useMutation({
    mutationFn: removeProfileAvatar,
  });
}

// ============================================================
// GET ADDRESSES
// ============================================================

export function useAddresses() {
  return useQuery({
    queryKey: queryKeys.profile.addresses,
    queryFn: getProfileAddresses,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}

// ============================================================
// CREATE ADDRESS
// ============================================================

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProfileAddress,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}

// ============================================================
// UPDATE ADDRESS
// ============================================================

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfileAddress,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}

// ============================================================
// DELETE ADDRESS
// ============================================================

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProfileAddress,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}

// ============================================================
// SET DEFAULT ADDRESS
// ============================================================

export function useSetDefaultAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: setDefaultProfileAddress,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.addresses,
      });
    },
  });
}
