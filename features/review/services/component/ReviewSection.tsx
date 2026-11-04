"use client";

import { useState } from "react";
import { Star, Trash2, Pencil, X } from "lucide-react";
import { useAuth } from "@/contexts/auth/authContext";
import {
  createReview,
  updateReview,
  deleteReview,
} from "@/features/review/services/rev";
import { useProduct } from "@/features/product/hooks/useProduct";
import { useProductReviews } from "../../hooks/useProductReviews";
type ReviewSectionProps = {
  productId: number;
};
export default function ReviewSection({ productId }: ReviewSectionProps) {
  const { user } = useAuth();
  const { data: product } = useProduct(productId);
  const seller = product?.sellerId === user?.id;
  // New review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  // Editing review form
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  // Form state
  const [submitting, setSubmitting] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const {
    reviews,
    loading,
    error,
    averageRating,
    totalReviews,
    refreshReviews,
  } = useProductReviews(productId);
  /*
  |--------------------------------------------------------------------------
  | CREATE REVIEW
  |--------------------------------------------------------------------------
  */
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
      setFormSuccess("");
      await createReview(productId, rating, comment.trim());
      setComment("");
      setRating(5);
      await refreshReviews();
      setFormSuccess("Your review was submitted successfully.");
    } catch (error: any) {
      console.error("Failed to create review:", error);
      setFormError(
        error?.response?.data?.message ||
          "Failed to submit review. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  /*
  |--------------------------------------------------------------------------
  | START EDITING
  |--------------------------------------------------------------------------
  */
  const handleEdit = (
    reviewId: number,
    currentRating: number,
    currentComment: string,
  ) => {
    setEditingReviewId(reviewId);
    setEditRating(currentRating);
    setEditComment(currentComment);
    setFormError("");
    setFormSuccess("");
  };
  /*
  |--------------------------------------------------------------------------
  | CANCEL EDITING
  |--------------------------------------------------------------------------
  */
  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
    setFormError("");
  };
  /*
  |--------------------------------------------------------------------------
  | UPDATE REVIEW
  |--------------------------------------------------------------------------
  */
  const handleUpdate = async (reviewId: number) => {
    if (!editComment.trim()) {
      setFormError("Please write a comment.");
      return;
    }
    try {
      setSubmitting(true);
      setFormError("");
      setFormSuccess("");
      await updateReview(reviewId, editRating, editComment.trim());
      setEditingReviewId(null);
      setEditRating(5);
      setEditComment("");
      await refreshReviews();
      setFormSuccess("Your review was updated successfully.");
    } catch (error: any) {
      console.error("Failed to update review:", error);
      setFormError(
        error?.response?.data?.message ||
          "Failed to update review. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  /*
  |--------------------------------------------------------------------------
  | DELETE REVIEW
  |--------------------------------------------------------------------------
  */
  const handleDelete = async (reviewId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );
    if (!confirmed) return;
    try {
      setDeletingReviewId(reviewId);
      setFormError("");
      setFormSuccess("");
      await deleteReview(reviewId);
      if (editingReviewId === reviewId) {
        handleCancelEdit();
      }
      await refreshReviews();
      setFormSuccess("Your review was deleted successfully.");
    } catch (error: any) {
      console.error("Failed to delete review:", error);
      setFormError(
        error?.response?.data?.message ||
          "Failed to delete review. Please try again.",
      );
    } finally {
      setDeletingReviewId(null);
    }
  };
  /*
  |--------------------------------------------------------------------------
  | STAR RATING INPUT
  |--------------------------------------------------------------------------
  */
  const renderRatingInput = (
    selectedRating: number,
    onSelect: (value: number) => void,
    disabled: boolean,
  ) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(star)}
          aria-label={`Rate ${star} out of 5 stars`}
          aria-pressed={selectedRating === star}
          className="rounded-sm transition hover:scale-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Star
            size={24}
            className={
              star <= selectedRating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );
  return (
    <section className="mt-12 border-t border-gray-100 pt-10">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
        <div className="mt-3 flex flex-wrap items-center gap-3">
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
            {totalReviews > 0
              ? `${averageRating.toFixed(1)} (${totalReviews} ${
                  totalReviews === 1 ? "review" : "reviews"
                })`
              : "No reviews yet"}
          </span>
        </div>
      </div>
      {/* General feedback messages */}
      {formSuccess && (
        <div
          role="status"
          className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"
        >
          {formSuccess}
        </div>
      )}
      {formError && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600"
        >
          {formError}
        </div>
      )}
      {/* Create Review Form */}
      {user && !seller && (
        <div className="mb-10 rounded-2xl border border-gray-100 bg-gray-50 p-5">
          <h3 className="mb-1 font-semibold text-gray-800">Leave a Review</h3>
          <p className="mb-4 text-sm text-gray-500">
            Only customers who have received and paid for this product can leave
            a review.
          </p>
          {/* Rating */}
          <div className="mb-4">
            <p className="mb-2 text-sm font-medium text-gray-700">
              Your rating
            </p>
            {renderRatingInput(rating, setRating, submitting)}
          </div>
          {/* Comment */}
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Share your experience with this product..."
            rows={4}
            maxLength={2000}
            disabled={submitting}
            className="block focus:outline-none ring-black ring focus:ring-2 p-3  rounded-lg w-full max-[350px]:placeholder:text-sm max-[350px]:p-1"
          />
          <div className="mt-1 text-right text-xs text-gray-400">
            {comment.length}/2000
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || !comment.trim()}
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
      {/* Reviews List */}
      {loading ? (
        <p className="text-sm text-gray-500">Loading reviews...</p>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-4">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => void refreshReviews()}
            className="mt-2 text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center">
          <Star size={36} className="mx-auto mb-3 text-gray-300" />
          <p className="font-medium text-gray-700">No reviews yet</p>
          {!seller && (<p className="mt-1 text-sm text-gray-500">
            Be the first person to review this product.
          </p>)}
        </div>
      ) : (
        <div className="space-y-5">
          {reviews.map((review) => {
            const isOwnReview = user?.id === review.userId;
            const isEditing = editingReviewId === review.id;
            const isDeleting = deletingReviewId === review.id;
            return (
              <article
                key={review.id}
                className="rounded-2xl border border-gray-100 bg-white p-5"
              >
                {/* Reviewer Information */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-gray-800">
                      {review.user.name}
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-600">
                      Verified purchase
                    </p>
                    <div
                      className="mt-1 flex gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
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
                  {/* Edit and Delete Actions */}
                  {isOwnReview && !isEditing && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleEdit(review.id, review.rating, review.comment)
                        }
                        disabled={submitting || deletingReviewId !== null}
                        className="text-gray-400 transition hover:text-emerald-600 disabled:opacity-50"
                        aria-label="Edit review"
                        title="Edit review"
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(review.id)}
                        disabled={deletingReviewId !== null || submitting}
                        className="text-gray-400 transition hover:text-red-500 disabled:opacity-50"
                        aria-label="Delete review"
                        title="Delete review"
                      >
                        {isDeleting ? (
                          <span className="text-xs">Deleting...</span>
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  )}
                </div>
                {/* Editing Form or Review Comment */}
                {isEditing ? (
                  <div className="mt-5">
                    <p className="mb-2 text-sm font-medium text-gray-700">
                      Update your rating
                    </p>
                    {renderRatingInput(editRating, setEditRating, submitting)}
                    <textarea
                      value={editComment}
                      onChange={(event) => setEditComment(event.target.value)}
                      rows={4}
                      maxLength={2000}
                      disabled={submitting}
                      placeholder="Update your review..."
                      className="mt-3 w-full resize-none rounded-xl border border-gray-200 p-3 text-sm outline-none transition focus:border-emerald-600 disabled:opacity-60"
                    />
                    <div className="mt-1 text-right text-xs text-gray-400">
                      {editComment.length}/2000
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleUpdate(review.id)}
                        disabled={submitting || !editComment.trim()}
                        className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {submitting ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={submitting}
                        className="flex items-center gap-1 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                      >
                        <X size={15} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                      {review.comment}
                    </p>
                    <p className="mt-3 text-xs text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString("en-GH", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
