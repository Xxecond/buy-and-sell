"use client";

import { useCallback, useEffect, useState } from "react";

import { getProductReviews, type Review } from "@/features/review/services/rev";

export const useProductReviews = (productId: number) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [totalReviews, setTotalReviews] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const fetchReviews = useCallback(async () => {
    if (!Number.isInteger(productId) || productId <= 0) {
      setReviews([]);
      setAverageRating(0);
      setTotalReviews(0);
      setLoading(false);
      setError("");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getProductReviews(productId);

      setReviews(data.reviews);
      setAverageRating(data.averageRating);
      setTotalReviews(data.totalReviews);
    } catch (err: unknown) {
      console.error("Failed to load reviews:", err);

      setError("Failed to load reviews.");
      setReviews([]);
      setAverageRating(0);
      setTotalReviews(0);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  return {
    reviews,
    setReviews,
    loading,
    error,
    averageRating,
    totalReviews,
    refreshReviews: fetchReviews,
  };
};
