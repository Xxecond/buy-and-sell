"use client";

import { useQuery } from "@tanstack/react-query";

import { getWishlist } from "@/features/wishlist/services/wish";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useWishlistQuery() {
  return useQuery({
    queryKey: queryKeys.wishlist.all,
    queryFn: getWishlist,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
  });
}
