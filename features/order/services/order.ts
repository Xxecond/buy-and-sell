import type { OrderData, Order } from "../types";
import api from "@/lib/api";

export const createOrder = async (orderData: OrderData) => {
  const response = await api.post("/api/orders", orderData);
  return response.data;
};

export const getMyOrders = async (): Promise<Order[]> => {
  const response = await api.get<Order[]>("/api/orders");
  return response.data;
};

export const getOrderById = async (id: number): Promise<Order> => {
  const response = await api.get<Order>(`/api/orders/${id}`);
  return response.data;
};

export const getSellerOrders = async () => {
  const response = await api.get("/api/orders/sales");
  return response.data;
};

export const updateSellerOrderItemStatus = async (
  itemId: number,
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED",
) => {
  const response = await api.patch(`/api/orders/items/${itemId}/status`, {
    status,
  });

  return response.data;
};

export const cancelOrder = async (id: number) => {
  const response = await api.patch(`/api/orders/${id}/cancel`);
  return response.data;
};

export const confirmCashCollection = async (orderId: number) => {
  const response = await api.patch(
    `/api/orders/${orderId}/confirm-cash-collection`,
  );

  return response.data;
};



