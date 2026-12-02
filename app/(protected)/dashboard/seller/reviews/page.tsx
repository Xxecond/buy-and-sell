"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import {
  Star,
  Search,
  MessageSquare,
  RefreshCw,
  AlertCircle,
  UserRound,
  Package,
  CalendarDays,
  CheckCircle2,
  Filter,
} from "lucide-react";

import api from "@/lib/api";
import SellerHeroCard from "@/components/cards/sellerHeroCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

function RatingStars({ rating, size = 15 }: { rating: number; size?: number }) {
  return (
    <div className="flex items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
          }
        />
      ))}
    </div>
  );
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function SellerReviewsPage() {
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("ALL");

  const { data, isLoading, isError, refetch, isFetching } =
    useQuery<SellerReviewsResponse>({
      queryKey: ["seller", "reviews"],
      queryFn: async () => {
        const response = await api.get("/api/reviews/seller");
        return response.data;
      },
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: 1,
    });

  const reviews = data?.reviews ?? [];

  const filteredReviews = useMemo(() => {
    const term = search.trim().toLowerCase();

    return reviews.filter((review) => {
      const matchesSearch =
        !term ||
        review.user?.name?.toLowerCase().includes(term) ||
        review.product?.title?.toLowerCase().includes(term) ||
        review.comment?.toLowerCase().includes(term) ||
        String(review.id).includes(term);

      const matchesRating =
        ratingFilter === "ALL" || review.rating === Number(ratingFilter);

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

  const stats = [
    {
      label: "Total Reviews",
      value: reviews.length,
      icon: MessageSquare,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Average Rating",
      value: `${averageRating.toFixed(1)} / 5`,
      icon: Star,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      label: "5-Star Reviews",
      value: fiveStarReviews,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Low Ratings",
      value: lowRatingReviews,
      icon: AlertCircle,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const clearFilters = () => {
    setSearch("");
    setRatingFilter("ALL");
  };

  return (
    <div className="min-h-full space-y-6">
      {/* Header */}
      <SellerHeroCard
        icon={MessageSquare}
        title="Customer Reviews"
        description="View feedback and ratings for your products."
        rightContent={
          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <p className="text-xs text-slate-400">Total Reviews</p>
            <p className="text-lg font-semibold text-white">
              {isLoading ? "—" : (data?.totalReviews ?? 0)}
            </p>
          </div>
        }
      />

      {/* Statistics */}
      <section>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, color, bg }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${bg}`}
              >
                <Icon size={19} className={color} />
              </div>

              <div>
                <p className="text-xl font-bold text-slate-900">
                  {isLoading ? "—" : value}
                </p>

                <p className="text-xs font-medium text-slate-500 md:text-sm">
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">All Reviews</h2>
          <p className="text-sm text-slate-500">{reviews.length} reviews</p>
        </div>

        {/* Search and Filters */}
        <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <Input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reviews..."
                className=" pl-9"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Filter
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                />

                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger className="pl-9">
                    <SelectValue placeholder="All ratings" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All ratings</SelectItem>
                    <SelectItem value="5">5 stars</SelectItem>
                    <SelectItem value="4">4 stars</SelectItem>
                    <SelectItem value="3">3 stars</SelectItem>
                    <SelectItem value="2">2 stars</SelectItem>
                    <SelectItem value="1">1 star</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Clear
              </button>

              <button
                type="button"
                onClick={() => void refetch()}
                disabled={isFetching}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={isFetching ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Showing {filteredReviews.length} of {reviews.length} reviews
          </p>
        </div>

        {/* Loading */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
              >
                <div className="flex gap-4">
                  <div className="h-10 w-10 rounded-lg bg-slate-100" />

                  <div className="flex-1 space-y-3">
                    <div className="h-4 w-32 rounded bg-slate-100" />
                    <div className="h-3 w-20 rounded bg-slate-100" />
                    <div className="h-4 w-full rounded bg-slate-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : isError && reviews.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <AlertCircle className="mx-auto text-red-500" size={28} />

            <p className="mt-3 font-semibold text-slate-800">
              Unable to load reviews
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 text-sm font-semibold text-emerald-600"
            >
              Try again
            </button>
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <MessageSquare size={28} className="mx-auto text-slate-300" />

            <p className="mt-3 font-semibold text-slate-800">
              {reviews.length === 0 ? "No reviews yet" : "No matching reviews"}
            </p>

            {reviews.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 text-sm font-semibold text-emerald-600"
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
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
              >
                {/* Reviewer */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 font-bold text-emerald-700">
                      {review.user?.name?.charAt(0)?.toUpperCase() || (
                        <UserRound size={18} />
                      )}
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        {review.user?.name || "Unknown customer"}
                      </h3>

                      <p className="text-xs text-slate-500">
                        Review #{review.id}
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <RatingStars rating={review.rating} />

                        <span className="text-xs font-semibold text-slate-600">
                          {review.rating}/5
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays size={16} />
                    {formatDate(review.createdAt)}
                  </div>
                </div>

                {/* Comment */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                    {review.comment}
                  </p>
                </div>

                {/* Product */}
                <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                  {review.product?.imageUrl ? (
                    <Image
                      src={review.product.imageUrl}
                      alt={review.product.title}
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                      <Package size={18} className="text-slate-400" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {review.product?.title || "Unknown product"}
                    </p>

                    <p className="text-xs text-slate-500">
                      Product #{review.product?.id}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
