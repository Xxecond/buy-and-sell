import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  cancelOrder,
  getMyOrders,
  getOrderById,
} from "@/features/order/services/order";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useOrders() {
  return useQuery({
    queryKey: queryKeys.orders.all,
    queryFn: getMyOrders,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => getOrderById(id),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (orderId: number) => cancelOrder(orderId),

    onSuccess: async (_, orderId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.orders.detail(orderId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.orders.all,
        }),
      ]);
    },
  });
}
