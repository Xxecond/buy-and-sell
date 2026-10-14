"use client";

import { useQuery } from "@tanstack/react-query";

import { getCart } from "@/features/cart/services/cart";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useCartQuery() {
  return useQuery({
    queryKey: queryKeys.cart.all,
    queryFn: getCart,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
}
