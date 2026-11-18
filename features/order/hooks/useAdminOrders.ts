import { useQuery } from "@tanstack/react-query";
import { getAdminOrders } from "../services/adminOrder";

export const adminOrderKeys = {
  all: ["admin-orders"] as const,
};

export function useAdminOrders() {
  const query = useQuery({
    queryKey: adminOrderKeys.all,
    queryFn: getAdminOrders,
    staleTime: 5 * 60 * 1000,
  });

  return {
    orders: query.data ?? [],
    loading: query.isPending,
    error: query.isError,
    refetch: query.refetch,
    refreshing: query.isFetching,
  };
}
