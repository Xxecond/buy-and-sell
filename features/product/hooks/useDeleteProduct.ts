"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteProduct } from "@/features/product/services/prod";
import { queryKeys } from "@/lib/react-query/queryKeys";

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.myProducts,
      });
    },
  });
}
