import { OrderData,  } from "../type";

import api from "@/lib/api";

export const createOrder = async (orderData: OrderData) => {
  console.log("hey", orderData);
  const response = await api.post("/api/orders", orderData);

  return response.data;
};

export const getMyOrders = async () => {
  const response = await api.get("/api/orders");

  return response.data;
};

export const getOrderById = async (id: number) => {
  const response = await api.get(`/api/orders/${id}`);

  return response.data;
};

export const getSellerOrders = async () => {
  const response = await api.get("/api/orders/sales");
  return response.data;
};

export const updateSellerOrderItemStatus = async (
  itemId: number,
  status:
    | "PENDING"
    | "PROCESSING"
    | "SHIPPED"
    | "DELIVERED"
    | "CANCELLED"
) => {
  const response = await api.patch(
    `/api/orders/items/${itemId}/status`,
    {
      status,
    }
  );

  return response.data;
};

export const cancelOrder = async (id: number) => {
  const response = await api.patch(
    `/api/orders/${id}/cancel`
  );

  return response.data;
};