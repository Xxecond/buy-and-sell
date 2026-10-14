"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getSellerRequest,
  type SellerRequest,
} from "@/features/seller/services/seller";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useSellerRequest(enabled = true) {
  return useQuery<SellerRequest | null>({
    queryKey: queryKeys.seller.request,
    queryFn: getSellerRequest,
    enabled,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
