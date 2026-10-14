"use client";

import { useQuery } from "@tanstack/react-query";

import { getMyProducts } from "@/features/product/services/prod";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useMyProducts() {
  return useQuery({
    queryKey: queryKeys.products.myProducts,
    queryFn: getMyProducts,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
