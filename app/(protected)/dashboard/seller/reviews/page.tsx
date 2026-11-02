"use client";

import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import {
  Star,
  MessageSquare,
  Package,
  Loader2,
  AlertCircle,
  UserRound,
  CalendarDays,
} from "lucide-react";

import api from "@/lib/api";

interface SellerReview {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: number;
    name: string;
  };
  product: {
    id: number;
    title: string;
    imageUrl: string | null;
  };
}

interface SellerReviewsResponse {
  totalReviews: number;
  averageRating: number;
  reviews: SellerReview[];
}

const ratingLabels = [5, 4, 3, 2, 1];

function RatingStars({
  rating,
  size = "h-4 w-4",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-slate-100 text-slate-200"
          }`}
        />
      ))}
    </div>
  );
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default function SellerReviewsPage() {
  const { data, isLoading, isError, refetch } = useQuery<SellerReviewsResponse>(
    {
      queryKey: ["seller", "reviews"],
      queryFn: async () => {
        const response = await api.get("/api/reviews/seller");
        return response.data;
      },
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
    },
  );

  const reviews = data?.reviews ?? [];
  const totalReviews = data?.totalReviews ?? 0;
  const averageRating = data?.averageRating ?? 0;

  const ratingCounts = ratingLabels.map((rating) => ({
    rating,
    count: reviews.filter((review) => review.rating === rating).length,
  }));

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <MessageSquare className="h-4 w-4" />
          Seller Center
          <span>/</span>
          <span className="font-medium text-emerald-700">Reviews</span>
        </div>

        <div className="mt-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Customer Reviews
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            See what customers are saying about your products.
          </p>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-[350px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
          <p className="text-sm text-slate-500">Loading customer reviews...</p>
        </div>
      )}

      {/* Error */}
      {isError && !isLoading && (
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white px-5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-6 w-6 text-red-500" />
          </div>

          <h2 className="mt-4 font-semibold text-slate-900">
            Unable to load reviews
          </h2>

          <p className="mt-2 max-w-sm text-sm text-slate-500">
            Something went wrong while retrieving your customer reviews. Please
            try again.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Try again
          </button>
        </div>
      )}

      {/* Content */}
      {!isLoading && !isError && (
        <>
          {/* Rating Overview */}
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Average Rating */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-slate-500">
                Average Rating
              </p>

              <div className="mt-5 flex items-center gap-4">
                <span className="text-5xl font-bold tracking-tight text-slate-900">
                  {averageRating.toFixed(1)}
                </span>

                <div>
                  <RatingStars
                    rating={Math.round(averageRating)}
                    size="h-5 w-5"
                  />

                  <p className="mt-2 text-xs text-slate-500">Out of 5 stars</p>
                </div>
              </div>

              <p className="mt-5 text-xs text-slate-400">
                Based on {totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"}
              </p>
            </div>

            {/* Total Reviews */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Reviews
                </p>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <MessageSquare className="h-5 w-5 text-emerald-600" />
                </div>
              </div>

              <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900">
                {totalReviews}
              </p>

              <p className="mt-3 text-xs text-slate-400">
                Customer feedback across your products
              </p>
            </div>

            {/* Rating Distribution */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900">
                Rating Distribution
              </h2>

              <div className="mt-5 space-y-3">
                {ratingCounts.map(({ rating, count }) => {
                  const percentage =
                    totalReviews > 0 ? (count / totalReviews) * 100 : 0;

                  return (
                    <div key={rating} className="flex items-center gap-3">
                      <span className="w-3 text-xs font-medium text-slate-600">
                        {rating}
                      </span>

                      <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />

                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-amber-400 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <span className="w-6 text-right text-xs text-slate-500">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Reviews List */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="font-semibold text-slate-900">All Reviews</h2>

                <p className="mt-1 text-xs text-slate-500">
                  Customer feedback for your products
                </p>
              </div>

              <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                {totalReviews} {totalReviews === 1 ? "Review" : "Reviews"}
              </span>
            </div>

            {reviews.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
                  <MessageSquare className="h-7 w-7 text-slate-300" />
                </div>

                <h3 className="mt-5 font-semibold text-slate-900">
                  No reviews yet
                </h3>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  Customer reviews will appear here when buyers share their
                  experiences with your products.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="p-5 transition-colors hover:bg-slate-50/50 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row">
                      {/* Product Image */}
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                        {review.product.imageUrl ? (
                          <Image
                            src={review.product.imageUrl}
                            alt={review.product.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center">
                            <Package className="h-6 w-6 text-slate-300" />
                          </div>
                        )}
                      </div>

                      {/* Review Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {review.product.title}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                              <span className="flex items-center gap-1.5">
                                <UserRound className="h-3.5 w-3.5" />
                                {review.user.name}
                              </span>

                              <span className="flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5" />
                                {formatDate(review.createdAt)}
                              </span>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <RatingStars rating={review.rating} />

                            <span className="text-sm font-semibold text-slate-700">
                              {review.rating}.0
                            </span>
                          </div>
                        </div>

                        <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                          {review.comment}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
