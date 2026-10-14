"use client";

import { useQuery } from "@tanstack/react-query";

import { getMyOrders } from "@/features/order/services/order";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useOrders() {
  return useQuery({
    queryKey: queryKeys.orders.all,
    queryFn: getMyOrders,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
