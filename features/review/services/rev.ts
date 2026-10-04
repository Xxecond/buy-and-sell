import api from "@/lib/api";

export type ReviewUser = {
  id: number;
  name: string;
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

export const getProductReviews = async (
  productId: number,
): Promise<Review[]> => {
  const response = await api.get(`/api/reviews/product/${productId}`);

  return response.data;
};

export const createReview = async (
  productId: number,
  rating: number,
  comment: string,
): Promise<Review> => {
  const response = await api.post("/api/reviews", {
    productId,
    rating,
    comment,
  });

  return response.data;
};

export const updateReview = async (
  reviewId: number,
  rating: number,
  comment: string,
): Promise<Review> => {
  const response = await api.patch(`/api/reviews/${reviewId}`, {
    rating,
    comment,
  });

  return response.data;
};

export const deleteReview = async (reviewId: number) => {
  const response = await api.delete(`/api/reviews/${reviewId}`);

  return response.data;
};
