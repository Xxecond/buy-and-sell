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

export type ProductReviewsResponse = {
  productId: number;
  totalReviews: number;
  averageRating: number;
  reviews: Review[];
};



export type AdminReview = {
  id: number;
  rating: number;
  comment: string;
  userId: number;
  productId: number;
  createdAt: string;
  updatedAt: string;

  user: {
    id: number;
    name: string;
  };

  product: {
    id: number;
    title: string;
    imageUrl: string | null;
  };
};

export type AdminReviewsResponse = {
  totalReviews: number;
  reviews: AdminReview[];
};

export const getProductReviews = async (
  productId: number,
): Promise<ProductReviewsResponse> => {
  const response = await api.get<ProductReviewsResponse>(
    `/api/reviews/product/${productId}`,
  );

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

export const getAdminReviews = async (): Promise<AdminReviewsResponse> => {
  const response = await api.get<AdminReviewsResponse>("/api/admin/reviews");

  return response.data;
};

export const deleteAdminReview = async (
  reviewId: number,
): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(
    `/api/admin/reviews/${reviewId}`,
  );

  return response.data;
};