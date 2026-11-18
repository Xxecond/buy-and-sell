"use client";

import { useQuery } from "@tanstack/react-query";

import { getProductsByCategory } from "@/features/product/services/prod";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useProductsByCategory(slug: string) {
  return useQuery({
    queryKey: queryKeys.products.category(slug),
    queryFn: () => getProductsByCategory(slug),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
