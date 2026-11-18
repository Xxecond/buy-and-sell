import api from "@/lib/api";

// Types
export type ReviewUser = {
  id: number;
  name: string;
};

export type ReviewProduct = {
  id: number;
  title: string;
  imageUrl: string | null;
};

export type Review = {
  id: number;
  rating: number;
  comment: string;
  userId: number;
  productId: number;
  createdAt: string;
  updatedAt: string;
  user: ReviewUser;
};

export type AdminReview = {
  id: number;
  rating: number;
  comment: string;
  userId: number;
  productId: number;
  createdAt: string;
  updatedAt: string;
  user: ReviewUser | null;
  product: ReviewProduct | null;
};

// Responses
export type ProductReviewsResponse = {
  productId: number;
  totalReviews: number;
  averageRating: number;
  reviews: Review[];
};

export type AdminReviewsResponse = {
  totalReviews: number;
  reviews: AdminReview[];
};

// Get product reviews
export const getProductReviews = async (
  productId: number,
): Promise<ProductReviewsResponse> => {
  const { data } = await api.get<ProductReviewsResponse>(
    `/api/reviews/product/${productId}`,
  );

  return data;
};

// Create review
export const createReview = async (
  productId: number,
  rating: number,
  comment: string,
): Promise<Review> => {
  const { data } = await api.post<Review>("/api/reviews", {
    productId,
    rating,
    comment,
  });

  return data;
};

// Update review
export const updateReview = async (
  reviewId: number,
  rating: number,
  comment: string,
): Promise<Review> => {
  const { data } = await api.patch<Review>(`/api/reviews/${reviewId}`, {
    rating,
    comment,
  });

  return data;
};

// Delete own review
export const deleteReview = async (
  reviewId: number,
): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(
    `/api/reviews/${reviewId}`,
  );

  return data;
};

// Get all reviews (Admin)
export const getAdminReviews = async (): Promise<AdminReviewsResponse> => {
  const { data } = await api.get<AdminReviewsResponse>("/api/admin/reviews");

  return data;
};

// Delete review (Admin)
export const deleteAdminReview = async (
  reviewId: number,
): Promise<{ message: string }> => {
  const { data } = await api.delete<{ message: string }>(
    `/api/admin/reviews/${reviewId}`,
  );

  return data;
};
