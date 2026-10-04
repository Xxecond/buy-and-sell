import api from "@/lib/api";

export type ProductStatus = "PENDING" | "APPROVED" | "REJECTED";

export const getPendingProducts = async () => {
  alert("CALLED GPP");
  const response = await api.get("/api/products/admin/pending");

  return response.data;
};

export const updateProductStatus = async (
  productId: number,
  status: "APPROVED" | "REJECTED",
) => {
  alert(`CALLED_UPS, ${productId}`);
  const response = await api.patch(`/api/products/admin/${productId}/status`, {
    status,
  });

  return response.data;
};

export const deleteProduct = async (id: number) => {
  alert(`CALLED_UPS, ${id}`);
  const response = await api.delete(`/api/products/${id}`);
  return response.data;
};
