"use client";

import { useQuery } from "@tanstack/react-query";

import { getAdminStats } from "@/features/admin/services/admin";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useAdminStats() {
  return useQuery({
    queryKey: queryKeys.admin.stats,
    queryFn: getAdminStats,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
