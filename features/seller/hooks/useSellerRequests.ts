"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getSellerRequests,
  getSellerRequest,
  updateSellerRequest,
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

export function useMySellerRequest(enabled = true) {
  return useQuery<SellerRequest | null>({
    queryKey: queryKeys.seller.request,
    queryFn: getSellerRequest,
    enabled,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}

export function useUpdateSellerRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      status,
    }: {
      requestId: number;
      status: "APPROVED" | "REJECTED";
    }) => updateSellerRequest(requestId, status),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.seller.requests(),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.seller.request,
      });
    },
  });
}
