"use client";

import { useQuery } from "@tanstack/react-query";

import { getProductReviews } from "@/features/review/services/rev";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useProductReviewsQuery(productId: number | null | undefined) {
  return useQuery({
    queryKey: productId ? queryKeys.reviews.product(productId) : ["reviews", "product", "invalid"],
    queryFn: () => {
      if (!productId || productId <= 0) {
        throw new Error("Invalid product id");
      }

      return getProductReviews(productId);
    },
    enabled: !!productId && productId > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}
