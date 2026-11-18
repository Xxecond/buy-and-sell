"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createProductWithImages } from "@/features/product/services/prod";
import { queryKeys } from "@/lib/react-query/queryKeys";

import type { CreateProductData } from "@/features/product/types";

type ProductCreationData = Omit<CreateProductData, "imageUrl" | "images">;

type CreateProductVariables = {
  product: ProductCreationData;
  images: File[];
};

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ product, images }: CreateProductVariables) =>
      createProductWithImages(product, images),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.myProducts,
      });
    },
  });
}
