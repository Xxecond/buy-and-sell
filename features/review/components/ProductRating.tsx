"use client";

import { Star } from "lucide-react";

type ProductRatingProps = {
  rating: number;
  reviewCount: number;
  loading?: boolean;
  showReviewLabel?: boolean;
};

export default function ProductRating({
  rating,
  reviewCount,
  loading = false,
  showReviewLabel = true,
}: ProductRatingProps) {
  if (loading) {
    return (
      <div className="mb-3 flex items-center gap-2">
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} size={16} className="text-gray-200" />
          ))}
        </div>
        <span className="text-sm text-gray-400">Loading reviews...</span>
      </div>
    );
  }

  if (reviewCount === 0) {
    return (
      <div className="mb-3 md:flex items-center gap-2">
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} size={16} className="text-gray-300" />
          ))}
        </div>

        <span className="text-sm text-gray-500 ">No reviews yet</span>
      </div>
    );
  }

  return (
    <div className="mb-3 flex max-[500px]:flex-col max-[500px]:gap-0 min-[640px]:max-[722px]:flex-col min-[640px]:max-[722px]:items-start min-[640px]:max-[722px]:gap-0 max-[500px]:items-start items-center gap-2">
      <div className="flex gap-2 justify-center">
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={16}
              className={
                star <= Math.round(rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }
            />
          ))}
        </div>
        <span className="text-sm font-semibold text-gray-700">
          {rating.toFixed(1)}
        </span>
      </div>
      <div className="md:flex flex-col">
        <span className="text-sm text-gray-500">
          ({reviewCount} {showReviewLabel && `${reviewCount === 1 ? "review" : "reviews"}`})
        </span>
      </div>
    </div>
  );
}
