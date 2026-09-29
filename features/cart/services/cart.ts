import api from "@/lib/api";

export type CartItem = {
  id: number;
  quantity: number;

  product: {
    id: number;
    title: string;
    price: number | string;
    imageUrl: string;
    stock: number;
    available: boolean;
  };
};

export type Cart = {
  id: number;
  items: CartItem[];
};

export const getCart = async (): Promise<Cart> => {
  const response = await api.get("/api/carts");

  return response.data;
};

export const addToCart = async (productId: number, quantity = 1) => {
  if (quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }

  const response = await api.post("/api/carts", {
    productId,
    quantity,
  });

  return response.data;
};

export const updateCartItem = async (itemId: number, quantity: number) => {
  if (quantity < 1) {
    throw new Error("Quantity must be at least 1");
  }

  const response = await api.patch(`/api/carts/items/${itemId}`, {
    quantity,
  });

  return response.data;
};

export const removeFromCart = async (itemId: number) => {
  const response = await api.delete(`/api/carts/items/${itemId}`);

  return response.data;
};

export const clearCart = async () => {
  const response = await api.delete("/api/carts");

  return response.data;
};
