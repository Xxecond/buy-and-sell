"use client";

import { useQuery } from "@tanstack/react-query";

import { getProductById } from "@/features/product/services/prod";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useProduct(productId: number | null | undefined) {
  return useQuery({
    queryKey: productId ? queryKeys.products.detail(productId) : ["products", "detail", "invalid"],
    queryFn: () => {
      if (!productId || productId <= 0) {
        throw new Error("Invalid product id");
      }

      return getProductById(productId);
    },
    enabled: !!productId && productId > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}
