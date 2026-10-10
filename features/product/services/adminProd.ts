import api from "@/lib/api";

export type ProductStatus = "PENDING" | "APPROVED" | "REJECTED";

export const getPendingProducts = async () => {
  const response = await api.get("/api/products/admin/pending");

  return response.data;
};

export const updateProductStatus = async (
  productId: number,
  status: "APPROVED" | "REJECTED",
) => {
  const response = await api.patch(`/api/products/admin/${productId}/status`, {
    status,
  });

  return response.data;
};

export const deleteProduct = async (id: number) => {
  const response = await api.delete(`/api/products/${id}`);
  return response.data;
};
