"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Star,
  Search,
  MessageSquare,
  Trash2,
  RefreshCw,
  AlertCircle,
  X,
  ShieldCheck,
  UserRound,
  Package,
  CalendarDays,
  BarChart3,
  Filter,
  CheckCircle2,
  Clock,
} from "lucide-react";
import Image from "next/image";

import {
  getAdminReviews,
  deleteAdminReview,
  type AdminReview,
} from "@/features/review/services/rev";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("ALL");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmReview, setConfirmReview] = useState<AdminReview | null>(
    null,
  );

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getAdminReviews();
      setReviews(response.reviews);
    } catch (err) {
      console.error("Failed to load admin reviews:", err);
      setError("Unable to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => {
      setNotice("");
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  const filteredReviews = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return reviews.filter((review) => {
      const matchesSearch =
        !searchTerm ||
        review.user?.name?.toLowerCase().includes(searchTerm) ||
        review.product?.title?.toLowerCase().includes(searchTerm) ||
        review.comment?.toLowerCase().includes(searchTerm) ||
        String(review.id).includes(searchTerm);

      const matchesRating =
        ratingFilter === "ALL" ||
        review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      : 0;

  const fiveStarReviews = reviews.filter(
    (review) => review.rating === 5,
  ).length;

  const lowRatingReviews = reviews.filter(
    (review) => review.rating <= 2,
  ).length;

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-GH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleDeleteReview = async () => {
    if (!confirmReview) return;

    const reviewId = confirmReview.id;

    setDeletingId(reviewId);
    setError("");

    try {
      await deleteAdminReview(reviewId);

      setReviews((currentReviews) =>
        currentReviews.filter((review) => review.id !== reviewId),
      );

      setConfirmReview(null);
      setNotice("Review deleted successfully.");
    } catch (err) {
      console.error("Failed to delete review:", err);
      setError("Unable to delete this review. Please try again.");
      setConfirmReview(null);
    } finally {
      setDeletingId(null);
    }
  };

  const statCards = [
    {
      icon: MessageSquare,
      label: "Total Reviews",
      value: reviews.length,
      description: "Customer feedback",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      icon: Star,
      label: "Average Rating",
      value: `${averageRating.toFixed(1)} / 5`,
      description: "Overall customer rating",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-500",
    },
    {
      icon: CheckCircle2,
      label: "5-Star Reviews",
      value: fiveStarReviews,
      description: "Highest-rated feedback",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-700",
    },
    {
      icon: AlertCircle,
      label: "Low Ratings",
      value: lowRatingReviews,
      description: "Reviews rated 1 or 2 stars",
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
  ];

  return (
    <div className="min-h-full space-y-7">
      {/* Page Header */}
      <section className="mb-7 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-7 text-white shadow-sm sm:px-7 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
                <MessageSquare
                  size={17}
                  className="text-emerald-400"
                />
              </div>

              <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
                Admin Center
              </span>
            </div>

            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              Customer Reviews
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Monitor customer feedback, review product ratings, and manage
              inappropriate reviews across your marketplace.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-sm">
            <ShieldCheck
              size={21}
              className="text-emerald-400"
            />

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Review Management
              </p>

              <p className="mt-1 text-sm font-semibold text-white">
                Administrator Access
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Notifications */}
      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0"
          />

          <p className="flex-1 font-medium">{notice}</p>

          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
            className="rounded-lg p-1 transition hover:bg-emerald-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="rounded-lg p-1 transition hover:bg-red-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="mt-5 h-7 w-20 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-2 h-3 w-28 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <section>
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Platform Snapshot
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
              Review Statistics
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {statCards.map(
              ({
                icon: Icon,
                label,
                value,
                description,
                iconBg,
                iconColor,
              }) => (
                <div
                  key={label}
                  className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                    >
                      <Icon
                        size={18}
                        className={iconColor}
                      />
                    </div>

                    <BarChart3
                      size={15}
                      className="text-slate-300 transition group-hover:text-emerald-500"
                    />
                  </div>

                  <p className="mt-5 truncate text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    {value}
                  </p>

                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    {label}
                  </p>

                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {description}
                  </p>
                </div>
              ),
            )}
          </div>
        </section>
      )}

      {/* Reviews Section */}
      <section>
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Customer Feedback
          </p>

          <h2 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
            All Product Reviews
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and moderate reviews submitted by customers.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-5 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search reviewer, product, comment, or review ID..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  value={ratingFilter}
                  onChange={(event) => setRatingFilter(event.target.value)}
                  aria-label="Filter by rating"
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-9 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 sm:w-44"
                >
                  <option value="ALL">All ratings</option>
                  <option value="5">5 stars</option>
                  <option value="4">4 stars</option>
                  <option value="3">3 stars</option>
                  <option value="2">2 stars</option>
                  <option value="1">1 star</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRatingFilter("ALL");
                }}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
              >
                Clear filters
              </button>

              <button
                type="button"
                onClick={() => void loadReviews()}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-1 border-t border-slate-100 pt-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing{" "}
              <span className="font-bold text-slate-800">
                {filteredReviews.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-800">
                {reviews.length}
              </span>{" "}
              reviews
            </p>

            <p className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Review data from your marketplace
            </p>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex animate-pulse gap-4">
                  <div className="h-12 w-12 shrink-0 rounded-full bg-slate-100" />

                  <div className="flex-1 space-y-3">
                    <div className="h-4 w-36 rounded bg-slate-100" />
                    <div className="h-3 w-24 rounded bg-slate-100" />
                    <div className="h-4 w-full max-w-xl rounded bg-slate-100" />
                    <div className="h-4 w-2/3 max-w-md rounded bg-slate-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error && reviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <AlertCircle
                size={25}
                className="text-red-500"
              />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              Could not load reviews
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Check your connection and try loading the reviews again.
            </p>

            <button
              type="button"
              onClick={() => void loadReviews()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-50">
              <MessageSquare
                size={25}
                className="text-slate-300"
              />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              {reviews.length === 0
                ? "No reviews yet"
                : "No matching reviews"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {reviews.length === 0
                ? "Customer product reviews will appear here when customers submit feedback."
                : "Try changing your search term or rating filter to find the reviews you are looking for."}
            </p>

            {reviews.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRatingFilter("ALL");
                }}
                className="mt-4 text-sm font-bold text-emerald-700 transition hover:text-emerald-800"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReviews.map((review) => (
              <article
                key={review.id}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:border-slate-200 hover:shadow-md"
              >
                <div className="p-5 sm:p-6">
                  {/* Reviewer and Rating */}
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
                        {review.user?.name?.charAt(0)?.toUpperCase() || (
                          <UserRound size={19} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="break-words text-sm font-bold text-slate-900 sm:text-base">
                          {review.user?.name || "Unknown customer"}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Review #{review.id}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                          <div
                            className="flex items-center gap-0.5"
                            aria-label={`${review.rating} out of 5 stars`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={15}
                                className={
                                  star <= review.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-200"
                                }
                              />
                            ))}
                          </div>

                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                            {review.rating}{" "}
                            {review.rating === 1 ? "Star" : "Stars"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400 sm:justify-end">
                      <CalendarDays size={14} />

                      <span>{formatDate(review.createdAt)}</span>
                    </div>
                  </div>

                  {/* Review Comment */}
                  <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5">
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                      {review.comment}
                    </p>
                  </div>

                  {/* Product and Actions */}
                  <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      {review.product?.imageUrl ? (
                        <Image
                          src={review.product.imageUrl}
                          alt={review.product.title}
                          width={48}
                          height={48}
                          className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50">
                          <Package
                            size={20}
                            className="text-slate-400"
                          />
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                          Reviewed Product
                        </p>

                        <p className="mt-1 truncate text-sm font-semibold text-slate-800">
                          {review.product?.title || "Unknown product"}
                        </p>

                        <p className="mt-0.5 text-xs text-slate-400">
                          Product ID: {review.productId}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmReview(review)}
                      disabled={deletingId !== null}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-100 bg-white px-4 py-2.5 text-xs font-bold text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                      Delete review
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Delete Confirmation Dialog */}
      {confirmReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              deletingId === null
            ) {
              setConfirmReview(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-review-title"
            className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50">
                <Trash2
                  size={22}
                  className="text-red-600"
                />
              </div>

              <button
                type="button"
                onClick={() => setConfirmReview(null)}
                disabled={deletingId !== null}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <h2
              id="delete-review-title"
              className="mt-5 text-xl font-black tracking-tight text-slate-900"
            >
              Delete this review?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are about to permanently delete review #{confirmReview.id}
              from{" "}
              <span className="font-semibold text-slate-800">
                {confirmReview.user?.name || "this customer"}
              </span>
              . This action cannot be undone.
            </p>

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={14}
                    className={
                      index < confirmReview.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                    }
                  />
                ))}
              </div>

              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                {confirmReview.comment}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setConfirmReview(null)}
                disabled={deletingId !== null}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleDeleteReview()}
                disabled={deletingId !== null}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId === confirmReview.id ? (
                  <>
                    <RefreshCw
                      size={16}
                      className="animate-spin"
                    />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Confirm deletion
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}