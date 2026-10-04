import api from "@/lib/api";

export const getWishlist = async () => {
  const response = await api.get("/api/wishlists");

  return response.data;
};

export const addToWishlist = async (productId: number) => {
  const response = await api.post("/api/wishlists", {
    productId,
  });

  return response.data;
};

export const removeFromWishlist = async (productId: number) => {
  const response = await api.delete(`/api/wishlists/${productId}`);

  return response.data;
};

export const checkWishlist = async (productId: number) => {
  const response = await api.get(`/api/wishlists/check/${productId}`);

  return response.data;
};
