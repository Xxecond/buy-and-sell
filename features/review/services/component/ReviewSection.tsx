"use client";

import { useState } from "react";
import { Star, Trash2 } from "lucide-react";

import { useAuth } from "@/contexts/auth/authContext";
import { createReview, deleteReview } from "@/features/review/services/rev";

import { useProductReviews } from "../../hooks/useProductReviews";

type ReviewSectionProps = {
  productId: number;
};

export default function ReviewSection({ productId }: ReviewSectionProps) {
  const { user } = useAuth();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const { reviews, setReviews, loading, error, averageRating, refreshReviews } =
    useProductReviews(productId);

  const handleSubmit = async () => {
    if (!user) {
      setFormError("Please log in to leave a review.");
      return;
    }

    if (!comment.trim()) {
      setFormError("Please write a comment.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      await createReview(productId, rating, comment);

      setComment("");
      setRating(5);

      // Get the latest reviews from the backend
      await refreshReviews();
    } catch (error: any) {
      console.error("Failed to create review:", error);

      setFormError(
        error?.response?.data?.message || "Failed to submit review.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: number) => {
    try {
      await deleteReview(reviewId);

      // Refresh so rating + review count update too
      await refreshReviews();
    } catch (error: any) {
      console.error("Failed to delete review:", error);

      setFormError(
        error?.response?.data?.message || "Failed to delete review.",
      );
    }
  };

  return (
    <section className="mt-12 border-t border-gray-100 pt-10">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={18}
                className={
                  star <= Math.round(averageRating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }
              />
            ))}
          </div>

          <span className="text-sm text-gray-500">
            {reviews.length > 0
              ? `${averageRating.toFixed(1)} (${reviews.length} ${
                  reviews.length === 1 ? "review" : "reviews"
                })`
              : "No reviews yet"}
          </span>
        </div>
      </div>

      {/* Review Form */}
      {user && (
        <div className="mb-10 rounded-2xl border border-gray-100 bg-gray-50 p-5">
          <h3 className="mb-1 font-semibold text-gray-800">Leave a Review</h3>

          <p className="mb-4 text-sm text-gray-500">
            Only customers who purchased this product can leave a review.
          </p>

          {/* Rating */}
          <div className="mb-4">
            <p className="mb-2 text-sm font-medium text-gray-700">
              Your rating
            </p>

            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    size={24}
                    className={
                      star <= rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Share your experience with this product..."
            rows={4}
            className="w-full resize-none rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none transition focus:border-emerald-600"
          />

          {formError && (
            <p className="mt-2 text-sm text-red-600">{formError}</p>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="mt-4 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      )}

      {!user && (
        <div className="mb-8 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
          <a href="/auth/login" className="font-semibold underline">
            Log in
          </a>{" "}
          to leave a review.
        </div>
      )}

      {/* Reviews */}
      {loading ? (
        <p className="text-sm text-gray-500">Loading reviews...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center">
          <Star size={36} className="mx-auto mb-3 text-gray-300" />

          <p className="font-medium text-gray-700">No reviews yet</p>

          <p className="mt-1 text-sm text-gray-500">
            Be the first person to review this product.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-gray-100 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-gray-800">
                    {review.user.name}
                  </p>

                  <p className="mt-0.5 text-xs text-emerald-600">
                    Verified purchase
                  </p>

                  <div className="mt-1 flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={15}
                        className={
                          star <= review.rating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }
                      />
                    ))}
                  </div>
                </div>

                {user?.id === review.userId && (
                  <button
                    type="button"
                    onClick={() => handleDelete(review.id)}
                    className="text-gray-400 transition hover:text-red-500"
                    aria-label="Delete review"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>

              <p className="mt-4 text-sm leading-6 text-gray-600">
                {review.comment}
              </p>

              <p className="mt-3 text-xs text-gray-400">
                {new Date(review.createdAt).toLocaleDateString("en-GH")}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
