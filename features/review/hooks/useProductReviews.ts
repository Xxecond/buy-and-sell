"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getProductReviews, Review } from "@/features/review/services/rev";

export const useProductReviews = (productId: number) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProductReviews(productId);
      setReviews(data);
    } catch (error) {
      console.error("Failed to load reviews:", error);
      setError("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;

    const total = reviews.reduce((sum, review) => sum + review.rating, 0);

    return total / reviews.length;
  }, [reviews]);

  return {
    reviews,
    setReviews,
    loading,
    error,
    averageRating,
    refreshReviews: fetchReviews,
  };
};
