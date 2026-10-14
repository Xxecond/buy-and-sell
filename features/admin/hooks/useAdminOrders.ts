"use client";

import { useQuery } from "@tanstack/react-query";

import { getAdminOrders } from "@/features/admin/services/admin";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useAdminOrders() {
  return useQuery({
    queryKey: queryKeys.admin.orders,
    queryFn: getAdminOrders,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
