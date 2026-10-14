"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getSellerRequests,
  type SellerRequest,
  type SellerRequestStatus,
} from "@/features/seller/services/seller";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useSellerRequests(status?: SellerRequestStatus) {
  return useQuery<SellerRequest[]>({
    queryKey: queryKeys.seller.requests(status),
    queryFn: () => getSellerRequests(status),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
