"use client";

import { useQuery } from "@tanstack/react-query";

import { getSellerOrders } from "@/features/order/services/order";
import { queryKeys } from "@/lib/react-query/queryKeys";

export type SellerOrderItemStatus =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type SellerOrderItem = {
  id: number;
  quantity: number;
  price: string | number;
  status: SellerOrderItemStatus;
  product: {
    id: number;
    title: string;
    imageUrl: string;
  };
};

export type SellerOrder = {
  id: number;
  recipientName: string;
  phone: string;
  address: string;
  city?: string | null;
  region?: string | null;
  createdAt: string;
  paymentMethod: "MOBILE_MONEY" | "CARD" | "BANK_TRANSFER" | "CASH_ON_DELIVERY";
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  items: SellerOrderItem[];
};

export function useSellerOrders() {
  return useQuery<SellerOrder[]>({
    queryKey: queryKeys.orders.seller,
    queryFn: getSellerOrders,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
  });
}
