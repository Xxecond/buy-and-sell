"use client";

import { useQuery } from "@tanstack/react-query";

import { getProductReviews, type Review } from "@/features/review/services/rev";
import { queryKeys } from "@/lib/react-query/queryKeys";

export const useProductReviews = (productId: number) => {
  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.reviews.product(productId),
    queryFn: () => getProductReviews(productId),
    enabled: Number.isInteger(productId) && productId > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });

  const reviews = data?.reviews ?? [];
  const averageRating = data?.averageRating ?? 0;
  const totalReviews = data?.totalReviews ?? 0;

  return {
    reviews,
    setReviews: () => undefined,
    loading: isLoading,
    error: error ? "Failed to load reviews." : "",
    averageRating,
    totalReviews,
    refreshReviews: refetch,
  };
};
