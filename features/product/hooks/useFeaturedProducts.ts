"use client";

import { useQuery } from "@tanstack/react-query";

import { getFeaturedProducts } from "@/features/product/services/prod";
import type { Product } from "@/features/product/types";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useFeaturedProducts(limit = 8) {
  return useQuery<Product[]>({
    queryKey: [...queryKeys.products.all({}), "featured", limit],
    queryFn: () => getFeaturedProducts(limit),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}
