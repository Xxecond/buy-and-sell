"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getMyProductById,
  updateProduct,
  uploadProductImages,
  deleteProductImage,
  setPrimaryProductImage,
} from "@/features/product/services/prod";

import { queryKeys } from "@/lib/react-query/queryKeys";

type UpdateData = Parameters<typeof updateProduct>[1];

const productQueryKey = (id: number) => ["products", "my-product", id];

export function useEditProduct(id: number) {
  const queryClient = useQueryClient();

  const invalidateProducts = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: productQueryKey(id),
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.products.myProducts,
      }),
    ]);
  };

  const productQuery = useQuery({
    queryKey: productQueryKey(id),
    queryFn: () => getMyProductById(id),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 2 * 60 * 1000,
  });

  const saveMutation = useMutation({
    mutationFn: async ({
      data,
      files,
    }: {
      data: UpdateData;
      files: File[];
    }) => {
      if (files.length > 0) {
        await uploadProductImages(id, files);
      }

      const updatedProduct = await getMyProductById(id);

      const images = updatedProduct.images || [];

      const primaryImage =
        images.find(
          (image: { isPrimary: boolean; url: string }) => image.isPrimary,
        )?.url ||
        images[0]?.url ||
        updatedProduct.imageUrl ||
        "";

      return updateProduct(id, {
        ...data,
        imageUrl: primaryImage,
      });
    },
    onSuccess: invalidateProducts,
  });

  const deleteImageMutation = useMutation({
    mutationFn: deleteProductImage,
    onSuccess: invalidateProducts,
  });

  const primaryImageMutation = useMutation({
    mutationFn: setPrimaryProductImage,
    onSuccess: invalidateProducts,
  });

  return {
    productQuery,
    saveMutation,
    deleteImageMutation,
    primaryImageMutation,
  };
}
