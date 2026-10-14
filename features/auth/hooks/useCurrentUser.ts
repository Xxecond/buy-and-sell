"use client";

import { useQuery } from "@tanstack/react-query";

import { getCurrentUser } from "@/features/auth/services/auth";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.currentUser,
    queryFn: getCurrentUser,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
    retry: (failureCount, error) => {
      if (typeof error === "string") {
        return failureCount < 1;
      }

      return failureCount < 1;
    },
  });
}
