"use client";

import { useQuery } from "@tanstack/react-query";

import { getAllProducts } from "@/features/product/services/prod";
import type { Product, ProductFilters } from "@/features/product/types";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useProducts(filters: ProductFilters = {}) {
  return useQuery<Product[]>({
    queryKey: queryKeys.products.all(filters),
    queryFn: () => getAllProducts(filters),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}