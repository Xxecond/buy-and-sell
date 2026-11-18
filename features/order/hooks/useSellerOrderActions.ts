import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  updateSellerOrderItemStatus,
  confirmCashCollection,
} from "@/features/order/services/order";

import type { SellerOrderItemStatus } from "@/features/order/hooks/useSellerOrders";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useSellerOrderActions() {
  const queryClient = useQueryClient();

  const invalidateOrders = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.orders.seller,
      exact: true,
    });

  const updateStatus = useMutation({
    mutationFn: ({
      itemId,
      status,
    }: {
      itemId: number;
      status: SellerOrderItemStatus;
    }) => updateSellerOrderItemStatus(itemId, status),

    onSuccess: invalidateOrders,
  });

  const confirmCash = useMutation({
    mutationFn: (orderId: number) => confirmCashCollection(orderId),

    onSuccess: invalidateOrders,
  });

  return {
    updateStatus: updateStatus.mutateAsync,
    confirmCash: confirmCash.mutateAsync,
    isUpdatingStatus: updateStatus.isPending,
    isConfirmingCash: confirmCash.isPending,
  };
}
